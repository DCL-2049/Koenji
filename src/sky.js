import * as T from 'three/webgpu'
import {
  context,
  vec3,
  vec4,
  vec2,
  float,
  normalWorldGeometry,
  attribute,
  positionWorld,
  positionLocal,
  cameraPosition,
  mix,
  fog,
  uniform,
  texture,
  smoothstep,
} from 'three/tsl'
import { LOCAL, clamp, START, END, DEPTH, MID, HALL_AXIS, PLAZA } from './walk.js'
import { ambientVisibility } from './visibility.js'
import { plazaLight } from './streetLight.js'
import { irradiance, shine } from './irradiance.js'
import { random } from './kit.js'

const tau = Math.PI * 2
const cabinNight = uniform(0)
export const START_TIME = 17 * 60 + 27
export const defaultRate = 3
function smooth(lo, hi, x) {
  const t = clamp((x - lo) / (hi - lo), 0, 1)
  return t * t * (3 - 2 * t)
}

export function sunAt(minute) {
  const hour = (minute / 60 + 24) % 24
  const dh = ((hour + 23.92) % 24) - 12
  // Continue the arc below the horizon so the moon crosses midnight
  // without a discontinuity. The daylight part retains a 13½-hour span.
  const f = smooth(7.5, 12, Math.abs(dh))
  const angle = dh * Math.PI * (1 / 13.5 + f * (1 / 12 - 1 / 13.5))
  const y = 0.838 * Math.cos(angle)
  const azimuth = angle * (0.749 + f * 0.251)
  const horizontal = Math.sqrt(1 - y * y)
  return {
    x: horizontal * Math.cos(azimuth),
    y,
    z: -horizontal * Math.sin(azimuth),
    day: smooth(-0.17, 0.115, y),
    blue: smooth(0.182, 0.559, y),
    sunset: smooth(-0.155, -0.009, y) * (1 - smooth(0.024, 0.315, y)),
    light: smooth(-0.028, 0.198, y),
  }
}

// One seamless HDR density sheet supplies four correlated fields. Projection
// and illumination are evaluated per ray on the GPU, including at the zenith.
function cloudSheet() {
  const n = 1024,
    rng = random(23145)
  const data = new Uint8Array(n * n * 4)
  const value = new Float32Array(n * n),
    smoothField = new Float32Array(n * n)
  const rand = () => rng() * 2 - 1
  for (let cells = 4, weight = 1; cells <= 512; cells *= 2, weight *= 0.58) {
    const grid = Float32Array.from({ length: cells * cells }, rand)
    const mask = cells - 1,
      scale = cells / n
    for (let y = 0; y < n; y++) {
      const row = Math.floor(y * scale)
      const v = smooth(0, 1, y * scale - row)
      const top = row * cells,
        bottom = ((row + 1) & mask) * cells
      for (let x = 0; x < n; x++) {
        const i = y * n + x,
          col = Math.floor(x * scale)
        const next = (col + 1) & mask,
          u = smooth(0, 1, x * scale - col)
        const a = grid[top + col] * (1 - u) + grid[top + next] * u
        const b = grid[bottom + col] * (1 - u) + grid[bottom + next] * u
        const d = (a * (1 - v) + b * v) * weight
        value[i] += d
        if (cells < 64) smoothField[i] += d
      }
    }
  }
  for (let i = 0; i < n * n; i++) {
    data[i * 4] = clamp(123 + value[i] * 88, 0, 255)
    data[i * 4 + 1] = clamp(123 + smoothField[i] * 88, 0, 255)
    data[i * 4 + 2] = clamp(126 + (value[i] - smoothField[i]) * 646, 0, 255)
    data[i * 4 + 3] = rng() > 0.998 ? 60 + Math.floor(rng() * 195) : 0
  }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

const uColor = () => uniform(new T.Vector3())
const hue = (u, low, high, t) =>
  u.value.set(
    low[0] + (high[0] - low[0]) * t,
    low[1] + (high[1] - low[1]) * t,
    low[2] + (high[2] - low[2]) * t,
  )

// Soft diffuse light below the canopy, in the carriages and in the
// concourse. Analytic falloff avoids hundreds of individual point lights.
export function stationBounce(renderer, night, sunDir) {
  const p = positionWorld,
    s = p.z.negate()
  const ax = p.x.abs().min(p.x.sub(LOCAL).abs())
  const across = ax.sub(3.17).abs()
  const upper = smoothstep(-1.5, -0.08, p.y).mul(smoothstep(3.98, 4.36, p.y).oneMinus())
  const deck = smoothstep(4.26, 5, ax)
    .oneMinus()
    .mul(upper)
    .mul(smoothstep(START - 1, START + 2, s))
    .mul(smoothstep(END - 2, END + 1, s).oneMinus())
  const pool = across.mul(-0.86).exp().mul(s.mul(2.0944).cos().mul(0.15).add(0.85))
  const platform = deck.mul(pool.mul(0.933).add(0.456)).mul(night.mul(0.94).add(0.059))
  // In midday light the bright track bed, opposite platform and side
  // walls are large fill sources. The corrugated underside sees the
  // warm apron. A cooler skylight component reaches the walking surface.
  const daylight = sunDir.y.smoothstep(0.234, 0.764)
  const aperture = deck.mul(daylight).mul(across.mul(-0.358).exp().mul(0.318).add(0.824))
  const ny = normalWorldGeometry.y
  const bounceSky = mix(vec3(0.895, 0.746, 0.616), vec3(1.07, 1.182, 1.306), ny.mul(0.5).add(0.5))
    .mul(aperture)
    .mul(ny.abs().mul(0.544).add(0.642))
  const hallX = p.x.sub(LOCAL * 0.5)
  const h = s.negate().add(HALL_AXIS),
    hx = p.x.negate().add(LOCAL)
  const indoorEnd = smoothstep(13.88, 14.466, hallX.abs()).oneMinus().mul(7.29)
  const indoors = smoothstep(13.88, 17.88, hallX.abs())
    .oneMinus()
    .mul(smoothstep(26.94, 30, h))
    .mul(smoothstep(67.94, 71.6, h.sub(indoorEnd)).oneMinus())
  const below = p.y.smoothstep(-MID - 0.563, -MID + 0.047).oneMinus()
  const coffee = smoothstep(1.6, 2.89, hx)
    .mul(smoothstep(50, 52.8, h))
    .mul(smoothstep(58.86, 60, h).oneMinus())
  const bread = smoothstep(65.02, 68, h).mul(hallX.negate().add(0.105).smoothstep(-0.07, 0.718).oneMinus())
  const warm = coffee.add(bread)
  const lightGrid = irradiance(p)
  const bounce = lightGrid.rgb.mul(3.75)
  const corner = lightGrid.a.mul(-0.414).add(1)
  const fixture = normalWorldGeometry.y.mul(0.204).add(0.677)
  const concourse = indoors.mul(below)
  const wing = hallX
    .abs()
    .smoothstep(10.71, 11.18)
    .oneMinus()
    .mul(s.smoothstep(12.6, 13.7))
    .mul(s.smoothstep(66.8, 68).oneMinus())
  const transfer = wing.mul(below.oneMinus()).mul(p.y.smoothstep(-2.7, -0.076).oneMinus())
  const ambience = fixture.mul(1.111).add(night.mul(0.489))
  const indirect = mix(vec3(1, 0.949, 0.827), vec3(1.161, 0.799, 0.517), warm)
    .mul(concourse)
    .add(vec3(1.065, 0.896, 0.622).mul(transfer))
    .mul(ambience)
    .mul(corner)
  const direct = bounce
    .mul(normalWorldGeometry.y.mul(0.201).add(0.947))
    .mul(p.y.smoothstep(-0.95, 0.18).oneMinus())
  const soffit = hallX
    .abs()
    .sub(17.601)
    .abs()
    .mul(-0.384)
    .exp()
    .add(p.x.sub(16.291).abs().mul(-0.274).exp().mul(1.137))
    .mul(smoothstep(58, 61, h))
    .mul(smoothstep(67, 69, h).oneMinus())
    .mul(below)
  const cabin = ax
    .sub(6.03)
    .abs()
    .smoothstep(1.261, 1.413)
    .oneMinus()
    .mul(smoothstep(-0.975, -0.823, p.y))
    .mul(smoothstep(2.969, 3.07, p.y).oneMinus())
  const railX = ax.sub(6.03).abs()
  const seatLight = normalWorldGeometry.y
    .mul(0.194)
    .add(1.216)
    .add(railX.sub(0.739).abs().mul(-2.6).exp().mul(0.439))
    // Soft lateral spill under both diffusers. Keep the shadow under
    // the seat by letting the falloff reach the wall above the cushions.
    .add(p.y.smoothstep(0.373, 1.638).mul(0.394))
  const spill = vec3(0.794, 0.89, 1)
    .mul(platform)
    .add(bounceSky)
    .add(indirect)
    .add(direct)
    .add(vec3(1.041, 0.66, 0.395).mul(soffit).mul(night.mul(0.525).add(0.451)))
    .add(vec3(0.899, 1, 1.063).mul(cabin.mul(seatLight.add(night.mul(0.51)))))
  const ambient = ambientVisibility()
  renderer.contextNode = context({
    getAO: (original, { material }) => {
      if (
        material.transparent ||
        material.userData.exterior ||
        material.userData.busBay ||
        material.userData.busCabin
      )
        return original
      return original ? original.mul(ambient) : ambient
    },
    getGI: (original, { material }) => {
      if (material.transparent) return original
      if (material.userData.exterior) {
        const glow = plazaLight(p, night, false)
        return original ? original.add(glow) : glow
      }
      if (material.userData.busCabin) {
        const tubes = vec3(1, 0.951, 0.83).mul(night.mul(4.68).add(0.83))
        return original ? original.add(tubes) : tubes
      }
      if (material.userData.busBay) {
        const along = s.sub(PLAZA).abs().smoothstep(4, 9).oneMinus()
        const cross = p.x.sub(25).abs().min(p.x.add(34).abs())
        const level = cross.mul(-0.319).exp().mul(along).mul(night.mul(2.094).add(0.145))
        const shelter = vec3(1, 0.903, 0.755)
          .mul(level)
          .add(plazaLight(p, night, true))
        return original ? original.add(shelter) : shelter
      }
      return original ? original.add(spill) : spill
    },
  })
}

// Glancing reflections from rows of ceiling lights on the polished floor.
// They slide with the observer and break up at the grout seams.
export function glossFloor(style, train = false, mezz = false) {
  const src = style.mat
  const m = new T.MeshStandardNodeMaterial({
    color: src.color,
    map: src.map,
    normalMap: src.normalMap,
    roughnessMap: src.roughnessMap,
    roughness: src.roughness,
    metalness: src.metalness,
    vertexColors: true,
  })
  m.userData = { ...src.userData }
  const p = positionWorld
  const ray = p.sub(cameraPosition).normalize()
  const rise = ray.y.abs().max(0.076)
  const plane = p.xz.add(ray.xz.mul(train ? 2.22 : mezz ? 2.47 : 3.42).div(rise))
  const q = plane
  const fade = rise.oneMinus().pow(2).mul(rise.smoothstep(0.063, 0.197))
  let reflection
  if (train) {
    // The floor has a soft, slightly directional clear coat. Reflected
    // lamps break at the actual diffuser joints and at pressed seams.
    const local = p.x.negate().smoothstep(7.54, 7.95)
    const grain = texture(src.map).r
    const ripple = positionLocal.z
      .mul(31.37)
      .add(positionLocal.x.mul(9.38))
      .sin()
      .mul(positionLocal.z.mul(6.31).sin())
      .mul(0.016)
      .add(grain.sub(0.74).mul(0.117))
    const lampX = positionLocal.x.add(ray.x.mul(2.237).div(rise)).add(ripple)
    const lampZ = positionLocal.z.add(ray.z.mul(2.237).div(rise))
    const dx = lampX.abs()
    const joint = lampZ.add(1.3825).mod(2.765).sub(1.3825).abs().smoothstep(1.155, 1.39)
    const cove = dx.sub(0.739).abs().mul(-7.89).exp().mul(0.439).mul(joint.mul(0.461).oneMinus())
    const sides = dx.sub(1.263).abs().mul(-5.94).exp().mul(0.107)
    const floorX = positionLocal.x.abs()
    const dz = positionLocal.z.abs().add(2.5).mod(5).sub(2.5).abs()
    const inBay = dz.smoothstep(1.485, 1.875).oneMinus()
    const atDoor = floorX.smoothstep(0.461, 1.29).mul(inBay.oneMinus())
    const shadow = floorX.smoothstep(0.445, 0.948).mul(inBay.mul(0.518).add(0.118)).oneMinus()
    m.colorNode = texture(src.map).rgb.mul(shadow)
    // A frosted reflection from the window band, interrupted at each
    // door pillar. Project into car-local space so it follows the train.
    const across = positionLocal.x.add(ray.x.mul(1.433).div(rise))
    const along = positionLocal.z.add(ray.z.mul(1.433).div(rise))
    const offset = along.add(2.5).mod(5).sub(2.5).abs()
    const openings = offset.smoothstep(0.87, 1.48).oneMinus().add(offset.smoothstep(1.92, 2.37).mul(0.64))
    const windowBand = across
      .abs()
      .sub(1.29)
      .abs()
      .mul(-3.457)
      .exp()
      .mul(openings)
      .mul(cabinNight.mul(-0.75).add(1))
    const sideLight = positionLocal.x.abs().sub(0.23).abs().mul(-12).exp()
    const irregular = grain.mul(0.49).add(0.55)
    // A ray reflected in a polished patch of lino can reach the end
    // window only in one of the two driving cars. Measure it against the
    // cab partition in the moving car's coordinates, in either direction.
    const end = attribute('cabEnd', 'float')
    const toCab = ray.z.mul(end).smoothstep(0.26, 0.49)
    const dist = end.mul(9.658).sub(positionLocal.z).abs().div(ray.z.abs().max(0.15))
    const y = rise.mul(dist).add(ripple.mul(2.27)).add(0.081)
    const x = positionLocal.x.add(ray.x.mul(dist)).add(ripple).abs()
    const glass = x
      .smoothstep(0.226, 0.482)
      .oneMinus()
      .mul(y.smoothstep(0.914, 1.384))
      .mul(y.smoothstep(1.744, 2.068).oneMinus())
    const endLight = glass
      .mul(2.41)
      .add(x.smoothstep(0.5, 1.13).oneMinus().mul(0.157))
      .mul(toCab)
      .mul(y.smoothstep(2.04, 2.75).oneMinus())
      .mul(cabinNight.mul(-0.948).add(1))
    const chrome = across
      .abs()
      .sub(0.773)
      .add(ripple)
      .abs()
      .mul(-15.81)
      .exp()
      .mul(offset.sub(1.575).abs().mul(-4.6).exp())
      .mul(0.42)
    // A clear gangway returns a line of light just above the grazing
    // angle. Duller linoleum breaks up the reflection towards the sides.
    const aisle = floorX.mul(-7.43).exp().mul(rise.smoothstep(0.136, 0.31).oneMinus())
    const glare = aisle.mul(cabinNight.mul(-0.226).add(0.271))
    reflection = cove
      .add(glare)
      .add(sides)
      .add(windowBand.mul(0.421))
      .add(sideLight.mul(0.028))
      .add(chrome)
      .add(endLight)
      .mul(shadow)
      .add(atDoor.mul(0.083))
      .mul(local.mul(0.24).add(0.88))
      .mul(irregular)
  } else {
    // Reflect the real bulbs at their irregular spacing. Add a little
    // blur across the rough terrazzo as the light approaches the eye.
    const x = plane.x,
      s = plane.y.negate()
    const stone = texture(src.map)
    const scatter = stone.a.mul(-1.741).add(1.659).clamp(0.224, 1.28).mul(stone.g.mul(0.57).add(0.818))
    const footprint = shine(x, s, mezz)
    reflection = footprint.mul(mezz ? 0.178 : 0.124).mul(scatter)
    if (!mezz) {
      const threshold = p.z
        .add(HALL_AXIS - 50.6)
        .abs()
        .smoothstep(0.45, 1.511)
      reflection = reflection.mul(threshold)
    }
  }
  const tint = train ? vec3(0.914, 0.972, 1) : vec3(1, 0.925, 0.792)
  m.emissiveNode = tint.mul(fade.mul(reflection))
  return { ...style, mat: m }
}

export function skyDome(scene, renderer, sun, fill, dir) {
  const density = cloudSheet()
  const wind = uniform(0),
    day = uniform(1),
    night = cabinNight
  const sunDir = uniform(dir),
    moonDir = uniform(new T.Vector3())
  const skyTop = uColor(),
    horizon = uColor(),
    sunColor = uColor(),
    air = uColor()
  const overhead = uColor(),
    under = uColor(),
    glow = uniform(1),
    moisture = uniform(0.01)
  function atmosphereFor(v, reflected = false) {
    const el = v.y.saturate()
    const cosine = v.dot(sunDir).saturate(),
      halo = cosine.pow(9)
    const forward = cosine.pow(64).mul(0.87).add(cosine.pow(444).mul(0.43))
    const dome = mix(horizon, skyTop, el.mul(-4.56).exp().oneMinus())
    const haze = sunColor.mul(halo.mul(0.42).add(forward)).mul(glow)
    const disc = smoothstep(0.999936, 0.999971, cosine).mul(8).mul(glow)
    const flat = v.xz.div(el.max(0.026).add(0.048))
    const uv = flat
      .mul(0.102)
      .add(vec2(wind, wind.mul(0.271)))
      .add(vec2(0.157, 0.358))
    const high = flat.mul(vec2(0.067, 0.18)).add(vec2(0.721, wind.mul(0.618)))
    // A finer second field breaks up the edges over time. Broad shapes cast
    // shadows across themselves towards the side away from the sun.
    const base = texture(density, uv)
    const fine = texture(density, uv.mul(3.61).sub(vec2(wind.mul(1.997), wind.mul(0.449))))
    const mass = base.r.mul(0.736).add(fine.r.mul(0.264)).add(fine.b.sub(0.5).mul(0.037))
    const lightSide = sunDir.xz.mul(0.028)
    const next = reflected ? base : texture(density, uv.add(lightSide))
    const rim = base.r.sub(next.r).mul(2.55).add(0.484).saturate()
    const rimSun = smoothstep(0.45, 0.704, mass).mul(smoothstep(0.661, 0.854, mass).oneMinus())
    const threshold = day.mul(sunDir.y.smoothstep(0.25, 0.901)).mul(0.045)
    const thickness = smoothstep(0.548, 0.782, mass.add(threshold)).mul(halo.mul(-0.388).add(0.949))
    const alpha = thickness.mul(smoothstep(0.023, 0.196, el)).mul(0.965)
    const wisps = reflected ? fine : texture(density, high)
    const cirrus = smoothstep(0.523, 0.777, wisps.r.add(wisps.b.sub(0.5).mul(0.116)))
      .mul(0.299)
      .mul(smoothstep(0.083, 0.329, el))
    const cloud = mix(under, overhead, rim.mul(0.787).add(0.108)).add(
      sunColor.mul(rimSun).mul(halo.mul(0.945).add(0.079)).mul(glow),
    )
    const atmosphere = mix(dome, overhead, cirrus).add(haze)
    if (reflected) return mix(atmosphere, cloud, alpha)
    const moonCos = v.dot(moonDir).saturate()
    const arc = smoothstep(0.99981, 0.99985, moonCos)
    const maria = texture(density, v.xz.mul(4.93)).r.mul(0.396).add(0.617)
    const moon = vec3(0.692, 0.843, 1).mul(moonCos.pow(230).mul(0.18).add(arc.mul(2.361).mul(maria)))
    const stars = texture(density, v.xz.div(el.add(1)).mul(1.46))
      .level(0)
      .a.mul(smoothstep(0.025, 0.32, el))
      .mul(0.143)
    const nightDetails = moon.add(stars).mul(night)
    const clear = atmosphere.add(nightDetails).add(sunColor.mul(disc))
    const color = mix(clear, cloud, alpha).add(haze.mul(alpha).mul(0.386))
    return color
  }
  scene.backgroundNode = vec4(atmosphereFor(normalWorldGeometry.normalize()), 1)

  const ray = positionWorld.sub(cameraPosition),
    distance = ray.length().sub(2).max(0)
  const scatter = ray.normalize().dot(sunDir).saturate().pow(7)
  const outside = smoothstep(4.15, 21.6, positionWorld.x)
  const inside = smoothstep(-4.23, -1.4, cameraPosition.y)
  const extinction = distance.mul(moisture).mul(inside.mul(0.53).add(0.47)).mul(scatter.mul(0.506).add(1))
  const factor = extinction.pow(1.825).negate().exp().oneMinus()
  // Down the tracks trainsets are recycled beyond the original extent.
  // Across the station a second belt of measured shells closes the skyline.
  const range = smoothstep(21, 98, ray.x.abs()).mul(76).add(238)
  const limit = smoothstep(range.sub(52), range, distance)
  const lum = mix(factor, float(1), outside.mul(scatter).mul(0.041).mul(day).max(limit))
  const mist = air.add(sunColor.mul(0.293).mul(scatter).mul(day))
  scene.fogNode = fog(mist, lum)
  stationBounce(renderer, night, sunDir)
  const zp = new T.Vector3(0, 0, 1)
  let minute = START_TIME,
    elapsed = 0,
    speed = defaultRate,
    prevMinute = -5,
    paused = false
  const windows = [],
    foliage = []
  const fade = new T.Color(),
    lightTint = new T.Color()
  function update() {
    const at = sunAt(minute)
    const { x, y, z, blue, sunset, light } = at
    day.value = at.day
    const dark = 1 - smooth(-0.195, 0.057, y)
    night.value = dark
    dir.set(x, y, z)
    moonDir.value.set(0.53, -y * 0.77, -z * 0.935).normalize()
    glow.value = smooth(-0.085, 0.138, y) + 0.12 * sunset
    moisture.value = 0.0034 + (1 - blue) * 0.00412 - dark * 0.00111
    hue(
      skyTop,
      [0.003, 0.011, 0.045],
      [0.028 + sunset * 0.058, 0.252 + blue * 0.038, 0.776 + blue * 0.289],
      at.day,
    )
    hue(
      horizon,
      [0.041, 0.059, 0.101],
      [
        1.045 + sunset * 0.48 - blue * 0.427,
        0.979 - sunset * 0.427 - blue * 0.112,
        0.779 - sunset * 0.563 + blue * 0.36,
      ],
      at.day,
    )
    hue(
      overhead,
      [0.06, 0.085, 0.163],
      [1.56 + blue * 0.38, 1.432 - sunset * 0.746 + blue * 0.49, 1.264 - sunset * 0.898 + blue * 0.827],
      at.day,
    )
    hue(
      under,
      [0.015, 0.029, 0.078],
      [
        0.236 + blue * 0.171 + sunset * 0.153,
        0.323 + blue * 0.24 - sunset * 0.141,
        0.493 + blue * 0.294 - sunset * 0.267,
      ],
      at.day,
    )
    hue(sunColor, [1.974, 0.899, 0.188], [1.249, 1.232, 1.122], smooth(0.021, 0.592, y))
    hue(
      air,
      [0.042, 0.051, 0.083],
      [0.658 + sunset * 0.023 - blue * 0.176, 0.576 - sunset * 0.246, 0.445 - sunset * 0.236 + blue * 0.259],
      at.day,
    )
    fill.color.setHex(0x799ce0).lerp(fade.setHex(0xd0e5ff), at.day)
    fill.groundColor.setHex(0x7884b2).lerp(fade.setHex(0xffd9ba), at.day)
    fill.intensity = 0.134 + at.day * (0.49 + 0.265 * blue)
    sun.color
      .setHex(0xff9158)
      .lerp(lightTint.setHex(0xffdda3), smooth(0.012, 0.268, y))
      .lerp(fade.setHex(0xfff4e0), blue)
    sun.intensity = light * (10.98 + Math.max(0, y) * 4.96)
    scene.environmentIntensity = 0.064 + 0.099 * at.day
    for (const [m, threshold] of windows)
      m.emissiveIntensity = smooth(0.18 - threshold, -0.102 - threshold, y) * (m.userData.windowPower ?? 1.15)
    for (const m of foliage) m.color.setRGB(1 - dark * 0.853, 1 - dark * 0.829, 1 - dark * 0.693)
    renderer.toneMappingExposure = 0.94 - blue * 0.085 + dark * 0.152
    // Keep the shadow refresh interval short even on the slow clock.
    // A fixed threshold of four simulated seconds would visibly step.
    if (Math.abs(minute - prevMinute) < Math.min(0.069, speed / (60 * 7))) return
    prevMinute = minute
    fitShadow(light)
  }
  function fitShadow(light) {
    const { x, y, z } = dir
    const below = !!sun.userData.platformHidden
    // The platforms and the covered arcades are never in view together.
    // Use the same shadow budget for a wider, shorter rectangle downstairs.
    sun.target.position.set(LOCAL / 2, below ? -MID : 0.78, below ? -18 : -48)
    sun.target.updateMatrixWorld()
    sun.position.copy(sun.target.position).addScaledVector(dir, 174)
    // Fit both islands for every solar elevation. Track-aligned shadow axes
    // keep the long dimension on the wide side of the rectangular atlas.
    const cam = sun.shadow.camera
    cam.up.crossVectors(zp, dir).normalize()
    const w =
      (below ? 53 : (END - START) * 0.5 + 2) * Math.hypot(x, y) + Math.abs(z) * (below ? 44 : 15.5) + 3.9
    const h = Math.abs(cam.up.x) * (below ? 44 : 16.8) + Math.abs(cam.up.y) * (below ? 6.61 : 7.1) + 0.627
    Object.assign(cam, { left: -w, right: w, top: h, bottom: -h, near: 2, far: 346 })
    cam.updateProjectionMatrix()
    if (light > 0) sun.shadow.needsUpdate = true
  }
  update()
  return {
    floor(below) {
      if (!!sun.userData.platformHidden === below) return
      sun.userData.platformHidden = below
      fitShadow(sun.intensity)
    },
    get minute() {
      return minute
    },
    get elapsed() {
      return elapsed
    },
    get speed() {
      return paused ? 0 : speed
    },
    get rate() {
      return speed
    },
    get paused() {
      return paused
    },
    set(value) {
      if (Number.isFinite(value)) minute = ((value % 1440) + 1440) % 1440
      update()
    },
    rateTo(value) {
      if (Number.isFinite(value)) speed = clamp(value, 1, 720)
    },
    pause(hold = !paused) {
      paused = hold
    },
    lamps() {
      const seen = new Set()
      scene.traverse((obj) => {
        const m = obj.material
        if (!m || seen.has(m)) return
        seen.add(m)
        // userData is excluded from RenderObject's key. Distinguish the
        // getGI branches explicitly, otherwise the first visible pavement
        // can compile the outdoor shader for an indoor tactile tile.
        const zone = ['busBay', 'busCabin', 'exterior'].find((id) => m.userData[id])
        if (zone) {
          const base = m.customProgramCacheKey.bind(m)
          m.customProgramCacheKey = () => base() + '|station:' + zone
        }
        if (m.userData.windowLight != null) windows.push([m, m.userData.windowLight])
        if (m.userData.tree) foliage.push(m)
      })
      update()
    },
    tick(dt) {
      elapsed += dt
      wind.value = elapsed * 0.000564
      if (!paused) {
        minute = (minute + (dt * speed) / 60) % 1440
        update()
      }
    },
    frame(seconds, value = START_TIME + (seconds * speed) / 60) {
      elapsed = seconds
      wind.value = elapsed * 0.000564
      this.set(value)
    },
    night,
    reflection: (v) => atmosphereFor(v, true),
  }
}
