// Both 320 m sides of the elevated station, seen looking back from the
// surrounding streets. Keep moving trains and the sky out of the plates.
// Their reflections are evaluated separately at the current time.
import * as T from 'three/webgpu'
import {
  positionWorld,
  cameraPosition,
  normalWorldGeometry,
  materialEmissive,
  uv,
  float,
  vec2,
  vec3,
  mix,
  texture,
} from 'three/tsl'
import { LOCAL } from './layout.js'
import { interiors } from './windows.js'

// Ray/box intersection in the local frame of a window. Cell coordinates
// are measured before mip sampling, so the view stays put as the eye moves.
function roomView(sheet, cell, slot, eye, n) {
  const origin = vec3(cell.x.mul(0.714).add(0.143), cell.y.oneMinus().mul(0.607).add(0.218), 0)
  const front = n.dot(eye).abs().max(0.038)
  const side = n.z.mul(eye.x).sub(n.x.mul(eye.z))
  const dir = vec3(side.mul(0.88), eye.y.mul(1.022), front)
  const d = dir.sign().max(0).sub(origin).abs().div(dir.abs().max(0.0001))
  const p = origin.add(dir.mul(d.x.min(d.y).min(d.z))).saturate()
  const index = slot.x.add(slot.y.mul(5))
  const office = slot.y.smoothstep(2.37, 2.63)
  const shape = index.mod(12).add(office.mul(12))
  const plane = d.x.sub(d.z).smoothstep(-0.02, 0.02)
  const u = mix(p.z, p.x, plane)
  const face = d.x.min(d.z).sub(d.y).smoothstep(-0.009, 0.009)
  const row = shape.div(6).floor()
  const coord = vec2(shape.mod(6), row).add(vec2(u, p.y.oneMinus()).mul(0.947).add(0.026))
  const wall = texture(sheet, vec2(coord.x.div(6), coord.y.div(4).oneMinus())).rgb.mul(
    plane.mul(0.342).add(0.658),
  )
  const ceiling = p.y.smoothstep(0.15, 0.82)
  const strip = p.x
    .sub(0.5)
    .abs()
    .sub(0.206)
    .abs()
    .smoothstep(0.028, 0.039)
    .oneMinus()
    .mul(p.z.sub(0.5).abs().smoothstep(0.241, 0.264).oneMinus())
    .mul(ceiling)
  const top = vec3(0.059, 0.046, 0.042)
    .add(vec3(0.238, 0.253, 0.259).mul(ceiling))
    .add(vec3(1.034, 1.128, 1.157).mul(strip).mul(office.mul(1.344).add(0.589)))
  return mix(wall, top, face)
}

function stationElevations(renderer, scene, train, quality, captures) {
  const width = quality === 'high' ? 2048 : 1024
  const current = renderer.getRenderTarget(),
    bg = scene.background,
    sky = scene.backgroundNode
  const plates = []
  const groups = train.tracks.flatMap((t) => t.groups)
  const visible = groups.map((g) => g.visible)
  try {
    scene.backgroundNode = null
    scene.background = new T.Color(0.672, 0.783, 0.925)
    groups.forEach((g) => {
      g.visible = false
    })
    train.detail(new T.Vector3(0, 0, 900), quality)
    for (const side of [1, -1]) {
      const target = new T.RenderTarget(width, (width * 5) / 32, {
        type: T.HalfFloatType,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      })
      const camera = new T.OrthographicCamera(-160, 160, 40, -10, 0.064, 124)
      camera.position.set(side > 0 ? 8.28 : LOCAL - 8.28, 0, -48)
      camera.lookAt(LOCAL * 0.5, 0, -48)
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      captures.push(target)
      plates.push(target.texture)
    }
  } finally {
    renderer.setRenderTarget(current)
    groups.forEach((g, i) => {
      g.visible = visible[i]
    })
    train.detail(new T.Vector3(0, 1.622, -42), quality)
    scene.background = bg
    scene.backgroundNode = sky
  }
  return plates
}

export function streetReflections(renderer, scene, quality, train, sky, stock, cache, captures) {
  if (quality === 'low') return
  const [north, south] = cache?.slice(10) ?? stationElevations(renderer, scene, train, quality, captures)
  const p = positionWorld,
    eye = p.sub(cameraPosition).normalize(),
    n = normalWorldGeometry.normalize()
  const ray = eye.reflect(n)
  const main = p.x.smoothstep(LOCAL / 2 - 1, LOCAL / 2 + 1)
  const axis = mix(float(LOCAL), float(0), main)
  const sign = main.mul(2).sub(1)
  const approach = ray.x.mul(sign).negate()
  const x = p.x.sub(axis).abs()
  const crossing = x.sub(3.91).div(approach.max(0.081))
  const onPlatform = p.add(ray.mul(crossing))
  const frame = vec2(onPlatform.z.add(48).mul(sign).div(-320).add(0.5), float(40).sub(onPlatform.y).div(50))
  const level = quality === 'high' ? 1.17 : 0.511
  const a = texture(north, frame.saturate()).level(level).rgb
  const b = texture(south, frame.saturate()).level(level).rgb
  const rail = mix(b, a, main)
  const exterior = sky.reflection(ray)
  const valid = approach
    .smoothstep(0.16, 0.323)
    .mul(onPlatform.z.add(48).abs().smoothstep(137, 159).oneMinus())
    .mul(onPlatform.y.smoothstep(9, 21).oneMinus())
    .mul(x.smoothstep(6.3, 8.46))
  const dusk = sky.night.mul(-0.734).add(1)
  const colour = rail.min(1.6).mul(dusk)
  // The near line is 7.43 m from the island centre, outside the standing
  // edge of the gates. The same car elevations are shared with the platform.
  const point = p.add(ray.mul(x.sub(7.43).div(approach.max(0.081))))
  const along = stock.origin(sign, main).sub(point.z)
  const [body, double] = stock.sampleCar(false, main, along, point, sign)
  const trainMask = along
    .abs()
    .sub(main.mul(20).add(100))
    .smoothstep(-0.391, 0)
    .oneMinus()
    .mul(point.y.smoothstep(-0.201, 0.153))
    .mul(point.y.sub(double.mul(0.397)).smoothstep(2.623, 2.811).oneMinus())
  const town = mix(colour, body.min(1.91).mul(dusk), trainMask)
  const horizon = ray.y.smoothstep(-0.13, 0.14)
  const reflectedSky = mix(exterior, vec3(0.304, 0.371, 0.432).mul(dusk), 0.229)
  const view = mix(vec3(0.092, 0.102, 0.126).mul(dusk), reflectedSky.mul(0.813), horizon)
  const gloss = mix(view, town, valid)
  // Keep the sash, blinds and curtains visible. A narrow dark border at
  // each reveal softens the reflection at the edges of the window opening.
  const coord = vec2(
    uv().x.mul(1248 / 249),
    uv()
      .y.oneMinus()
      .mul(1024 / 170),
  )
  const cell = coord.fract()
  const slot = coord.floor()
  const room = roomView(interiors(), cell, slot, eye, n)
  const variation = slot.x.mul(0.438).add(slot.y.mul(0.353)).fract()
  const border = cell.sub(0.5).abs()
  const clean = border.x.max(border.y).smoothstep(0.425, 0.489).oneMinus()
  const grazing = n.dot(eye).abs().oneMinus().saturate().pow(3)
  const amount = grazing
    .mul(0.148)
    .add(0.093)
    .mul(clean.mul(0.695).add(0.305))
    .mul(variation.mul(0.64).add(0.738))
  const sparkle = gloss.mul(vec3(0.936, 0.997, 1.016)).mul(amount)
  const depth = variation.mul(-0.771).add(0.951).mul(clean)
  const ambient = room.mul(dusk).mul(0.117).mul(depth)
  const lamp = mix(vec3(1), room.mul(1.294).add(0.438), depth)
  const materials = new Set()
  scene.traverse((o) => {
    if (o.material?.userData.skyline) materials.add(o.material)
  })
  for (const m of materials) {
    m.emissiveNode = materialEmissive.mul(lamp).add(ambient).add(sparkle)
    m.needsUpdate = true
  }
}
