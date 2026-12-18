import * as T from 'three/webgpu'
import { streetReflections } from './exteriorGlass.js'
import { LOCAL, GATES, DEPTH, ARCADE, HALL_AXIS } from './walk.js'
import { services } from './service.js'
import { carAt, LIFT, LOCAL_LIFT } from './layout.js'
import {
  cameraPosition,
  positionWorld,
  positionLocal,
  normalWorldGeometry,
  vec2,
  vec3,
  cubeTexture,
  texture,
  float,
  mix,
  uniform,
} from 'three/tsl'

// Take one elevation and one cross-aisle view of each actual body type.
// The regular section is 2.5 m tall. The two-storey section needs the
// entire 4.2 m between the underframe and air-conditioning equipment.
function rollingStock(renderer, scene, quality, train, cache, captures) {
  const width = quality === 'high' ? 2048 : 1024
  const previous = renderer.getRenderTarget(),
    bg = scene.backgroundNode,
    time = train.time
  scene.backgroundNode = null
  function sample(index, car, double = false) {
    const line = services[index],
      z = -carAt(line, car)
    if (cache)
      return cache.slice(3 + (double ? 2 : index === 3 ? 4 : 0), 5 + (double ? 2 : index === 3 ? 4 : 0))
    train.seek(line.runs[0].start + 17.26)
    function slice(inside) {
      const upper = double ? 3.22 : inside ? 2.5 : 2.85
      const camera = new T.OrthographicCamera(
        -10,
        10,
        upper,
        double ? -0.98 : upper - 2.5,
        0.035,
        inside ? 1.422 : 3.58,
      )
      camera.position.set(line.x + (inside ? 0 : 1.76), 0, z)
      camera.lookAt(line.x - 2, 0, z)
      train.detail(camera.position, quality)
      const target = new T.RenderTarget(width, double ? (width * 7) / 32 : width / 8, {
        type: T.HalfFloatType,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      })
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      captures.push(target)
      return target.texture
    }
    return [slice(false), slice(true)]
  }
  const rapid = sample(0, 6),
    green = sample(0, 4, true),
    local = sample(3, 5)
  renderer.setRenderTarget(previous)
  scene.backgroundNode = bg
  train.seek(time)
  const line = train.tracks.map((t, i) => uniform(t.groups[0].position).z.sub(services[i].centre))
  function origin(side, main) {
    const right = side.saturate()
    return mix(mix(line[3], line[2], right), mix(line[0], line[1], right), main)
  }
  function sampleCar(inside, main, along, p, sign) {
    const i = inside ? 1 : 0,
      level = inside ? 1 : 1.3
    const u = along.mul(sign).div(20).fract()
    const ordinary = vec2(
      u,
      float(inside ? 2.5 : 2.85)
        .sub(p.y)
        .div(2.5)
        .saturate(),
    )
    const tall = vec2(u, float(3.22).sub(p.y).div(4.2).saturate())
    const single = mix(
      texture(local[i], ordinary).level(level).rgb,
      texture(rapid[i], ordinary).level(level).rgb,
      main,
    )
    // Both Green Cars sit between levels -60 and -20 relative to the
    // centre of a stopped Rapid. The Local formation has no Green Cars.
    const double = main.mul(along.add(40).abs().smoothstep(19.86, 20.1).oneMinus())
    return [mix(single, texture(green[i], tall).level(level).rgb, double), double]
  }
  return { origin, sampleCar }
}

function trainReflection({ origin, sampleCar }) {
  return (ray, background) => {
    const side = ray.x.sign()
    const dot = ray.x.abs().max(0.01)
    const main = positionWorld.x.smoothstep(LOCAL / 2 - 1, LOCAL / 2 + 1)
    const x = positionWorld.x.sub(mix(float(LOCAL), float(0), main))
    const length = float(4.56).sub(x.mul(side)).div(dot)
    const hit = positionWorld.add(ray.mul(length))
    const along = origin(side, main).sub(hit.z)
    const [body, double] = sampleCar(false, main, along, hit, side.negate())
    const aboveGate = positionWorld.y.add(ray.y.mul(float(3.99).sub(x.mul(side))).div(dot))
    const half = mix(float(services[3].half), float(services[0].half), main)
    const inside = along
      .abs()
      .sub(half)
      .smoothstep(-0.39, 0)
      .oneMinus()
      .mul(aboveGate.smoothstep(1.06, 1.22))
      .mul(hit.y.sub(double.mul(0.411)).smoothstep(2.56, 2.79).oneMinus())
      .mul(dot.smoothstep(0.12, 0.23))
    return mix(background, body.min(1.8), inside)
  }
}

// A separate camera looks across the aisle of each parked train family.
// Reflecting off a plane 2.67 m away gives the seats, wall cards and rails
// parallax as the viewer walks. The probe shares the moving car's origin.
function cabinReflection({ origin, sampleCar }) {
  return (ray, exterior) => {
    const x = positionWorld.x
    const main = x.smoothstep(LOCAL / 2 - 0.2, LOCAL / 2 + 0.2)
    const axis = mix(float(LOCAL), float(0), main)
    const side = x.sub(axis).sign()
    const centre = axis.add(side.mul(6.03))
    const interior = cameraPosition.x.sub(centre).abs().smoothstep(1.31, 1.64).oneMinus()
    const p = positionWorld.add(ray.mul(float(2.67).div(ray.x.abs().max(0.112))))
    const along = origin(side, main).sub(p.z)
    const [car, double] = sampleCar(true, main, along, p, x.sub(centre).sign())
    const deck = double.mul(along.div(20).fract().sub(0.5).abs().smoothstep(0.235, 0.26).oneMinus())
    const lightHeight = mix(2.335, mix(0.917, 2.915, positionWorld.y.smoothstep(0.89, 1.157)), deck)
    const lamp = positionWorld.x
      .add(ray.x.mul(lightHeight.sub(positionWorld.y)).div(ray.y.max(0.006)))
      .sub(centre)
      .abs()
    const streak = lamp
      .sub(mix(0.739, 0.512, deck))
      .abs()
      .mul(-23)
      .exp()
      .mul(ray.y.smoothstep(0, 0.12))
    const tint = vec3(0.921, 0.982, 1.018)
    const n = car
      .min(1.72)
      .mul(0.558)
      .add(tint.mul(streak.mul(1.46)))
    return mix(exterior, n, interior)
  }
}

// Project into the enclosing room first, then look up the same point
// from the probe. This keeps upright reflections upright as the eye moves.
function roomRay(probe, p, ray, lo, hi) {
  const bounds = mix(lo, hi, ray.sign().max(0))
  const d = bounds.sub(p).div(ray.abs().max(0.00001).mul(ray.sign().max(0).mul(2).sub(1)))
  const t = d.x.min(d.y).min(d.z).max(0.063)
  return p
    .add(ray.mul(t))
    .sub(vec3(probe.position.x, probe.position.y, probe.position.z))
    .normalize()
}

function roomProbe(renderer, scene, quality, x, s, texture, captures) {
  if (texture) return { position: new T.Vector3(x, 1.524 - DEPTH, -s), renderTarget: { texture } }
  const target = new T.CubeRenderTarget(quality === 'high' ? 256 : 128, {
    type: T.HalfFloatType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const probe = new T.CubeCamera(0.064, 62, target)
  probe.position.set(x, 1.524 - DEPTH, -s)
  probe.update(renderer, scene)
  captures.push(target)
  return probe
}

// A separate static probe for the public passage. Project rays onto the
// gate line, glazed arcade, floor and ceiling so nearby highlights move at
// the right pace. It has no per-frame scene render or framebuffer copy.
function captureConcourse(renderer, scene, quality, cache, captures) {
  if (quality === 'low') return
  const glass = [],
    floors = new Set(),
    metals = new Set(),
    ceilings = new Set()
  scene.traverse((o) => {
    if (o.material?.userData.indoorPane) {
      glass.push(o)
      o.visible = false
    }
    if (o.material?.userData.brushed) metals.add(o.material)
    if (o.material?.userData.hallFloor) floors.add(o.material)
    if (o.material?.userData.hallCeiling) ceilings.add(o.material)
  })
  const probe = roomProbe(renderer, scene, quality, LOCAL / 2, HALL_AXIS - 61.842, cache?.[0], captures)
  const ticket = roomProbe(renderer, scene, quality, -1.479, 19.248, cache?.[1], captures)
  const target = probe.renderTarget
  const p = positionWorld
  const n = normalWorldGeometry.normalize()
  const view = p.sub(cameraPosition).normalize()
  const ray = view.reflect(n)
  const lo = vec3(LOCAL - 7.8, -DEPTH, GATES - HALL_AXIS - 1)
  const hi = vec3(7.8, -DEPTH + 3.47, ARCADE - HALL_AXIS + 0.14)
  const corrected = roomRay(probe, p, ray, lo, hi)
  const paid = roomRay(ticket, p, ray, vec3(LOCAL - 2.86, -DEPTH, -27.11), vec3(2.91, 3.45 - DEPTH, -14.58))
  const lobby = p.z
    .add(HALL_AXIS)
    .smoothstep(GATES - 0.5, GATES + 1.25)
    .mul(
      p.z
        .add(HALL_AXIS)
        .smoothstep(ARCADE + 0.04, ARCADE + 1.55)
        .oneMinus(),
    )
  const lookup = new Map()
  for (const mesh of glass) {
    const type = mesh.material.userData.indoorPane
    if (!lookup.has(type)) {
      const pastry = type === 'case'
      const m = new T.MeshBasicNodeMaterial({ depthWrite: false, transparent: true })
      const edge = n.dot(view).abs().oneMinus().saturate().pow(3.5)
      const direction = mix(ray, corrected, lobby)
      const gloss = cubeTexture(target.texture, direction)
        .level(pastry ? 1.1 : 0.68)
        .rgb.min(3.8)
      m.name = 'Concourse · ' + type
      m.colorNode = gloss.mul(vec3(0.797, 0.922, 0.977)).add(vec3(0.013, 0.024, 0.028))
      m.opacityNode = mix(pastry ? 0.108 : 0.155, pastry ? 0.34 : 0.504, edge)
      lookup.set(type, m)
    }
    mesh.material = lookup.get(type)
    mesh.visible = true
  }
  const reach = p.z
    .smoothstep(-28.06, -24.116)
    .mul(p.z.smoothstep(1.53, 5.131).oneMinus())
    .mul(p.y.smoothstep(-5.91, -4.956).oneMinus())
  const edge = n.dot(view).abs().oneMinus().pow(3)
  const glints = (blur) => {
    const passage = cubeTexture(target.texture, corrected).level(blur).rgb
    const lane = cubeTexture(ticket.renderTarget.texture, paid).level(blur).rgb
    return mix(lane, passage, lobby).min(2.49)
  }
  for (const mat of metals) {
    const reflection = glints(quality === 'high' ? 1.756 : 1.271)
    const fade = reach.mul(edge.mul(0.318).add(0.311))
    mat.emissiveNode = mat.emissiveNode.mul(reach.mul(-0.474).add(1)).add(reflection.mul(fade))
    mat.needsUpdate = true
  }
  // Reflected signs on the satin soffit. The upper slab rises by half a
  // metre over the gate bank. The reflection is also visible at that height.
  for (const mat of ceilings) {
    const sector = p.z
      .smoothstep(-29, -23)
      .mul(p.z.smoothstep(0.564, 5.175).oneMinus())
      .mul(
        p.x
          .sub(LOCAL * 0.5)
          .abs()
          .smoothstep(11.36, 15.37)
          .oneMinus(),
      )
    const fade = edge.mul(0.324).add(0.136).mul(sector).mul(n.y.negate().saturate())
    const blur = mat.roughnessNode.mul(4.863).add(quality === 'high' ? 1.82 : 0.82)
    mat.emissiveNode = mat.emissiveNode.add(glints(blur).mul(fade))
    mat.needsUpdate = true
  }
  for (const mat of floors) {
    const fade = ray.y.abs().oneMinus().pow(2).mul(reach)
    const polish = mat.roughnessNode.mul(-1.933).add(1.66).clamp(0.088, 1.333)
    const blur = mat.roughnessNode.mul(5.194).add(quality === 'high' ? 1.178 : 0.377)
    mat.emissiveNode = mat.emissiveNode.mul(0.881).add(glints(blur).mul(fade).mul(polish).mul(0.273))
    mat.needsUpdate = true
  }
}

// The same compact car serves each island. Capture the closed car at
// its home position. Clip the six faces just past the door leaves to
// keep the shaft, the platform and passing trains out of the reflections.
function captureLift(renderer, scene, quality, cache, captures) {
  let source = cache?.[9]
  const half = quality !== 'high'
  if (!source) {
    const target = new T.CubeRenderTarget(half ? 128 : 256, {
      type: T.HalfFloatType,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    })
    const eye = new T.CubeCamera(0.037, 1.263, target)
    eye.position.set(0, 1.203, -LIFT)
    const before = scene.backgroundNode,
      bg = scene.background
    const sun = scene.getObjectByName('Late sun')
    const power = sun.intensity
    sun.intensity = 0
    scene.backgroundNode = null
    scene.background = new T.Color(0x303333)
    try {
      eye.update(renderer, scene)
    } finally {
      scene.backgroundNode = before
      scene.background = bg
      sun.intensity = power
    }
    source = target.texture
    captures.push(target)
  }
  // The cab only translates. Its doors translate and rotate beneath it.
  // This local position works for the panels, rails AND the sliding leaves.
  const local = positionWorld.x.lessThan(LOCAL / 2)
  const p = vec3(
    positionWorld.x.sub(local.select(float(LOCAL), float(0))),
    positionLocal.y,
    positionWorld.z.add(local.select(float(LOCAL_LIFT), float(LIFT))),
  )
  const view = positionWorld.sub(cameraPosition).normalize()
  const n = normalWorldGeometry.normalize()
  const ray = view.reflect(n)
  const point = { position: new T.Vector3(0, 1.203, 0) }
  const direction = roomRay(point, p, ray, vec3(-0.915, 0.026, -0.879), vec3(0.915, 2.251, 0.879))
  const edge = n.dot(view).abs().oneMinus().saturate().pow(3.1)
  const sample = (level) =>
    cubeTexture(source, direction)
      .level(Math.max(0.18, level - (half ? 0.95 : 0)))
      .rgb.min(2.95)
  const glass = new T.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  glass.name = 'Lift · silvered clear glazing'
  glass.colorNode = sample(0.488)
    .mul(vec3(0.831, 0.972, 1.026))
    .add(vec3(0.014, 0.023, 0.029))
  glass.opacityNode = mix(0.154, 0.591, edge)
  const enamel = new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.325, metalness: 0.467 })
  const head = positionLocal.y.smoothstep(0.06, 1.962)
  enamel.emissiveNode = sample(3.589)
    .mul(edge.mul(0.18).add(0.123))
    .add(vec3(0.052, 0.051, 0.049).mul(head.mul(0.93).add(0.34)))
  enamel.name = 'Lift · satin door panels'
  const metal = new Set()
  scene.traverse((o) => {
    const data = o.material?.userData
    if (data?.cabSteel) metal.add(o.material)
    if (data?.cabGlass) o.material = glass
    if (data?.cabLeaf) o.material = enamel
  })
  for (const mat of metal) {
    // A vertical lobe from the horizontal brush marks. The highlights
    // on the curved rails stay tied to the ceiling diffusers in transit.
    const r = sample(2.184),
      spread = vec3(0, 0.059, 0)
    const haze = cubeTexture(source, direction.add(spread))
      .level(half ? 1.82 : 2.77)
      .rgb.add(cubeTexture(source, direction.sub(spread)).level(half ? 1.82 : 2.77).rgb)
    const reflection = r.mul(0.486).add(haze.mul(0.257))
    mat.emissiveNode = mat.emissiveNode
      .mul(0.369)
      .add(reflection.mul(edge.mul(0.192).add(0.592)).mul(vec3(0.931, 0.969, 0.986)))
    mat.needsUpdate = true
  }
}

export function capturePlatform(renderer, scene, quality, train, sky, cache, captures) {
  const { night } = sky
  captureConcourse(renderer, scene, quality, cache, captures)
  const panes = []
  scene.traverse((mesh) => {
    if (mesh.material?.userData.pane) {
      panes.push(mesh)
      mesh.visible = false
    }
  })
  const target = cache
    ? { texture: cache[2] }
    : new T.CubeRenderTarget(quality === 'high' ? 256 : 128, {
        type: T.HalfFloatType,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      })
  const probe = cache ? new T.Object3D() : new T.CubeCamera(0.081, 132, target)
  // Centre of a clear bay. Neither side of the panorama should contain
  // close-up shelving or lettering that could repeat at other locations.
  probe.position.set(0, 1.495, -41.47)
  if (!cache) {
    train.detail(probe.position, quality)
    probe.update(renderer, scene)
    captures.push(target)
  }
  const stock = rollingStock(renderer, scene, quality, train, cache, captures)
  captureLift(renderer, scene, quality, cache, captures)
  streetReflections(renderer, scene, quality, train, sky, stock, cache, captures)
  const passingTrain = trainReflection(stock)
  const cabinGlass = cabinReflection(stock)
  const lookup = new Map()
  for (const mesh of panes) {
    const type = mesh.material.userData.pane
    if (!lookup.has(type)) {
      const m = new T.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: type === 'train' ? T.DoubleSide : T.FrontSide,
        forceSinglePass: true,
      })
      const n = normalWorldGeometry.normalize()
      const view = positionWorld.sub(cameraPosition).normalize()
      const ray = view.reflect(n)
      const edge = n.dot(view).abs().oneMinus().saturate().pow(4)
      const display = type !== 'train'
      const power = type === 'office' ? 0.183 : type === 'drinks' ? 0.107 : type === 'guide' ? 0.048 : 0.082
      const offset = vec3(
        positionWorld.x.sub(
          mix(float(LOCAL), float(0), positionWorld.x.smoothstep(LOCAL / 2 - 1, LOCAL / 2 + 1)),
        ),
        positionWorld.y.sub(probe.position.y),
        display ? positionWorld.z.mul(0.574).sin().mul(0.834) : float(0),
      )
      const distance = ray.x.sign().mul(3.9).sub(offset.x).abs().div(ray.x.abs().max(0.17))
      const corrected = ray.mul(distance).add(offset).normalize()
      const sample = cubeTexture(target.texture, corrected).level(1).rgb.min(2.5)
      const tint = display ? vec3(0.81, 0.946, 0.99) : vec3(0.66, 0.842, 0.91)
      const veil = display ? vec3(0.028, 0.044, 0.053) : vec3(0.009, 0.014, 0.018)
      const light = night.mul(-0.72).add(1)
      const reflected = display
        ? passingTrain(ray, sample).mul(light)
        : cabinGlass(ray, sample.mul(0.437).mul(light))
      m.colorNode = reflected.mul(tint).add(veil)
      m.opacityNode = mix(display ? power : 0.227, display ? 0.64 : 0.649, edge)
      m.name = type + ' · reflected canopy'
      lookup.set(type, m)
    }
    mesh.material = lookup.get(type)
    mesh.visible = true
  }
}
