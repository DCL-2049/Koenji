import * as T from 'three/webgpu'
import {
  vec3,
  vec4,
  float,
  mix,
  screenUV,
  pass,
  mrt,
  output,
  normalView,
  renderOutput,
  hash,
  screenCoordinate,
  luminance,
  smoothstep,
} from 'three/tsl'
import { bloom } from 'three/addons/tsl/display/BloomNode.js'
import { ssao } from 'three/addons/tsl/display/SSAONode.js'
import { fxaa } from 'three/addons/tsl/display/FXAANode.js'

import { skyDome } from './sky.js'

const sunVector = new T.Vector3(0.57, 0.264, -0.778).normalize()

// A compact procedural HDR panorama for glossy metal, glass and diffuse bounce.
// Bands replicate the openings between the skyline and the two canopy eaves.
function environment() {
  const w = 512,
    h = 256,
    data = new Uint16Array(w * h * 4)
  const half = T.DataUtils.toHalfFloat
  for (let y = 0, i = 0; y < h; y++) {
    const a = ((y + 0.5) / h - 0.5) * Math.PI
    const t = Math.sin(a),
      c = Math.cos(a)
    for (let x = 0; x < w; x++) {
      const b = ((x + 0.5) / w - 0.5) * Math.PI * 2
      const u = Math.cos(b) * c,
        v = Math.sin(b) * c
      const sun = Math.max(0, u * sunVector.x + v * sunVector.z + t * sunVector.y)
      const skyline = 0.055 + Math.sin(Math.floor(b * 12) * 41) * 0.07
      let l = 0.3,
        r = 0.96,
        g = 0.99,
        bl = 1.1
      if (t < -0.18) {
        l = 0.21
        r = 1.15
        bl = 0.78
      } else if (t < skyline) {
        l = 0.28 + 0.28 * Math.sin(Math.floor(b * 30) * 87) ** 2
        if (Math.abs(t + 0.06) < 0.027) {
          r = 1.6
          g = 0.24
          bl = 0.18
        }
      } else if (t < Math.abs(u) * 0.82 + 0.045) {
        l = 1.72 + 1.2 * sun ** 6 + 55 * sun ** 850
        r = 1 + sun * 0.35
        bl = 1 - sun * 0.23
      } else if (Math.abs(t - 0.85) < 0.018 && Math.abs(u) > 0.25) l = 5
      data[i++] = half(l * r)
      data[i++] = half(l * g)
      data[i++] = half(l * bl)
      data[i++] = half(1)
    }
  }
  const tex = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType)
  tex.mapping = T.EquirectangularReflectionMapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}

export function lightStation(scene, quality, renderer) {
  scene.environment = environment()
  scene.environmentIntensity = 0.154
  const fill = new T.HemisphereLight(0xd1e4ff, 0xffd3b4, 0.611)
  const sun = new T.DirectionalLight(0xffdaa1, 12.67)
  sun.name = 'Late sun'
  sun.target.position.set(-7.755, 0.78, -48)
  sun.position.copy(sun.target.position).addScaledVector(sunVector, 98)
  sun.castShadow = true

  // Rotate the shadow frustum to follow the projection of the long narrow deck.
  const cam = sun.shadow.camera
  cam.up.crossVectors(new T.Vector3(0, 0, 1), sunVector).normalize()
  Object.assign(cam, { left: -47, right: 47, top: 8.7, bottom: -8.7, near: 5, far: 189 })
  cam.updateProjectionMatrix()
  configureShadows(sun, quality)
  sun.shadow.bias = -0.000015
  sun.shadow.radius = 1.1
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  scene.add(sun.target, sun, fill)
  return { sun, fill, sky: skyDome(scene, renderer, sun, fill, sunVector.clone()) }
}

export const qualities = ['high', 'balanced', 'low']

function configureShadows(sun, level) {
  const [w, h, bias] = {
    high: [8192, 2048, 0.012],
    balanced: [4096, 1024, 0.021],
    low: [3072, 768, 0.029],
  }[level]
  if (sun.shadow.mapSize.x === w) return
  sun.shadow.mapSize.set(w, h)
  sun.shadow.normalBias = bias
  sun.shadow.needsUpdate = true
}

function makeFrame(renderer, scene, camera, level) {
  const high = level === 'high',
    low = level === 'low'
  // The compile pass can allocate the WebGL depth target before setup()
  // infers its type. Allocate floating-point reversed Z from the outset.
  const depthTexture = new T.DepthTexture(
    1,
    1,
    renderer.reversedDepthBuffer ? T.FloatType : T.UnsignedIntType,
  )
  // A change to the number or type of attachments forces WebGPU to
  // rebuild every material pipeline, stalling the next few seconds.
  // Keep one geometry pass format. Lower tiers still shade fewer pixels,
  // drop model detail, and reduce or skip the post-processing passes.
  const stable = renderer.backend.isWebGPUBackend
  const frame = pass(scene, camera, { samples: high || stable ? 4 : 0, depthTexture })
  if (!low || stable) frame.setMRT(mrt({ output, normal: normalView }))
  return frame
}
function makePipeline(renderer, scene, camera, level, frame) {
  const high = level === 'high',
    low = level === 'low'
  const pipeline = new T.RenderPipeline(renderer)
  pipeline.outputColorTransform = false
  const color = frame.getTextureNode('output')
  let image = color.rgb,
    contact,
    halation
  if (!low) {
    contact = ssao(frame.getTextureNode('depth'), frame.getTextureNode('normal'), camera)
    contact.radius.value = 0.46
    contact.intensity.value = 1.15
    contact.samples.value = high ? 16 : 8
    contact.resolutionScale = high ? 0.55 : 0.4
    halation = bloom(color, 0.07, 0.562, 1.231)
    halation.highPassFn = ({ input, threshold, smoothWidth }) => {
      const light = luminance(input.rgb)
      const bright = smoothstep(threshold, threshold.add(smoothWidth), light)
      return vec4(input.rgb.min(5.5).mul(bright), 1)
    }
    halation.setResolutionScale(high ? 0.45 : 0.28)
    image = image.mul(mix(1, contact.r, 0.86)).add(halation.rgb)
  }
  const grain = hash(screenCoordinate.x.add(screenCoordinate.y.mul(4093)).toUint())
    .sub(0.5)
    .mul(0.015)
  const vignette = float(1).sub(screenUV.sub(0.5).length().pow(2.4).mul(0.53))
  const toned = renderOutput(vec4(image.mul(vignette), 1), renderer.toneMapping, T.SRGBColorSpace)
  const edgeFilter = fxaa(toned)
  const aa = high ? mix(edgeFilter.textureNode, edgeFilter, 0.67) : edgeFilter
  // A small print-like toe protects detail in the deepest canopy shadows.
  const graded = aa.rgb.mul(vec3(0.96, 0.948, 0.935)).add(vec3(0.038, 0.031, 0.041))
  pipeline.outputNode = vec4(graded.add(grain), 1)
  return {
    pipeline,
    // Compile the pass with its real normals and output attachments. The
    // standalone renderer would cache a different set of shader variants.
    async compile() {
      const { toneMapping, outputColorSpace } = renderer
      renderer.toneMapping = T.NoToneMapping
      renderer.outputColorSpace = T.ColorManagement.workingColorSpace
      try {
        await frame.compileAsync(renderer)
      } finally {
        Object.assign(renderer, { toneMapping, outputColorSpace })
      }
    },
    park() {
      // Keep already compiled shaders but relinquish inactive, full-size targets.
      if (!renderer.backend.isWebGPUBackend) frame.setSize(1, 1)
      contact?.setSize(1, 1)
      halation?.setSize(128, 128)
      edgeFilter.textureNode.setSize(1, 1)
    },
  }
}

export async function createDisplay(canvas, scene, camera, quality, forceWebGL) {
  const renderer = new T.WebGPURenderer({
    canvas,
    forceWebGL,
    powerPreference: 'high-performance',
    alpha: false,
    reversedDepthBuffer: true,
  })
  await renderer.init()
  // WebGL 2 without clip control can't reverse depth. Select the log scale
  // before compiling materials to preserve both the close-up train seals
  // and millimetre-scale joints on distant facades.
  if (!renderer.reversedDepthBuffer) renderer.logarithmicDepthBuffer = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.94
  renderer.info.autoReset = false
  const lights = lightStation(scene, quality, renderer)
  const programs = new Map()
  const shared = renderer.backend.isWebGPUBackend ? makeFrame(renderer, scene, camera, quality) : null
  let active
  function resize() {
    const w = Math.max(1, window.innerWidth),
      h = Math.max(1, window.innerHeight)
    const pixels = { high: 2880000, balanced: 1650000, low: 820000 }[quality]
    const maxScale = {
      high: Math.max(1.24, devicePixelRatio),
      balanced: Math.max(1, devicePixelRatio * 0.8),
      low: 0.86,
    }[quality]
    const scale = Math.min(maxScale, Math.sqrt(pixels / (w * h)), 2)
    renderer.setPixelRatio(scale)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = 2 * Math.atan(T.MathUtils.clamp(0.733 / camera.aspect, 0.601, 1.177)) * T.MathUtils.RAD2DEG
    camera.updateProjectionMatrix()
  }
  function change(level) {
    active?.park()
    quality = level
    // Preserve the static sun atlas across changes. It is shared by the
    // render graphs, which retain bindings to its original depth texture.
    resize()
    if (!programs.has(level))
      programs.set(
        level,
        makePipeline(renderer, scene, camera, level, shared || makeFrame(renderer, scene, camera, level)),
      )
    active = programs.get(level)
  }
  change(quality)
  window.addEventListener('resize', resize)
  return {
    renderer,
    lights,
    get quality() {
      return quality
    },
    change,
    compile: () => active.compile(),
    draw() {
      renderer.info.reset()
      active.pipeline.render()
    },
  }
}
