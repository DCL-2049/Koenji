import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import { Kit, enamel, finish, paint, steel } from '../src/kit.js'
import { behindParapet, busAt, routes, STREET_Y } from '../src/road.js'
import { packShadows } from '../src/shadow.js'

test('joining sparse bays preserves indices, detail levels, street sides and glass order', () => {
  const scene = new T.Scene()
  const k = new Kit('Bays', 5, 0)
  const glass = finish({ transparent: true, opacity: 0.3 })()
  for (const side of [-1, 1]) {
    k.box(paint(0xe3e3e3), side, 0, 0, 0.02, 0.02, 0.02)
    k.box(paint(0xdddddd), side, 0, 10, 1, 1, 1)
    k.face(glass, side, 1, 0, 2, 1)
    k.face(glass, side, 1, 10, 2, 1)
  }
  const group = k.finish(scene)
  const solids = group.children.filter((m) => !m.material.transparent)
  assert.equal(solids.length, 2)
  assert.equal(group.children.length, 6)
  for (const { geometry: g } of solids) {
    const pos = g.attributes.position
    assert.deepEqual(g.userData.levels, [72, 36, 36, 36, 36])
    for (const [i, index] of g.index.array.entries()) {
      assert.ok(index < pos.count)
      assert.ok(i < 36 ? pos.getZ(index) < -9 : pos.getZ(index) > -1)
    }
    assert.ok(g.boundingBox.min.x * g.boundingBox.max.x > 0)
  }
})

test('one moving shadow per rigid group contains the painted geometry and ignores raycasts', () => {
  const scene = new T.Scene()
  const k = new Kit('Train')
  const lamp = finish({ alphaTest: 0.25 })()
  for (const [i, style] of [enamel(), steel(), paint(), lamp].entries()) k.box(style, i, 0, 0, 0.6, 0.3, 0.64)
  const train = k.finish(scene)
  const originals = train.children.slice(0, 3)
  const sun = new T.DirectionalLight()
  const eye = new T.PerspectiveCamera()
  packShadows(scene, sun, 2)
  const shadow = train.getObjectByName('Sun silhouette')
  assert.ok(shadow?.castShadow)
  assert.equal(shadow.layers.test(eye.layers), false)
  assert.equal(shadow.layers.test(sun.shadow.camera.layers), true)
  assert.equal(train.children[3].layers.test(sun.shadow.camera.layers), true)
  const g = shadow.geometry
  const xyz = (geo, i) => new T.Vector3().fromBufferAttribute(geo.attributes.position, geo.index.getX(i))
  let n = 0
  for (const mesh of originals) {
    assert.equal(mesh.layers.test(sun.shadow.camera.layers), false)
    for (let i = 0; i < mesh.geometry.index.count; i++) assert.deepEqual(xyz(g, n++), xyz(mesh.geometry, i))
  }
  assert.equal(n, g.index.count)
  train.position.z = -25
  scene.updateMatrixWorld()
  assert.equal(shadow.matrixWorld.elements[14], -25)
  const ray = new T.Raycaster()
  ray.layers.enableAll()
  assert.equal(
    ray.intersectObject(train).some((hit) => hit.object === shadow),
    false,
  )
  assert.ok(ray.intersectObject(train).length > 0)
})

test('coaches remain visible from street level and whenever a roof corner clears the viaduct', () => {
  let hidden = 0,
    exposed = 0
  for (const line of routes)
    for (const through of [true, false]) {
      for (let time = -13; time < 24; time += 0.4) {
        const { x, yaw } = busAt(line, through, 0, time)
        const wall = line.side === 1 ? 8.02 : -23.54
        assert.equal(behindParapet({ x: 0, y: -7.27 }, line.side, x, yaw), false)
        for (const pos of [-19, -15.51, -12, -3.86, 0, 3.86]) {
          const eye = { x: pos, y: 1.62 }
          const blocked = behindParapet(eye, line.side, x, yaw)
          if (blocked) hidden++
          else exposed++
          for (const u of [-5.58, 5.58])
            for (const v of [-1.76, 1.76]) {
              const corner = x + Math.cos(yaw) * u + Math.sin(yaw) * v
              const fraction = (wall - eye.x) / (corner - eye.x)
              const crossing = eye.y + fraction * (STREET_Y + 3.19 - eye.y)
              if (crossing > -0.366) assert.equal(blocked, false)
            }
        }
      }
    }
  assert.ok(hidden > 0 && exposed > 0)
})
