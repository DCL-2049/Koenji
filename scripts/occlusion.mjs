// Optional offline bake. No engine dependencies beyond the ones used to
// preview the scene. A WebGPU-capable Chrome is needed only to regenerate.
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { zones } from '../src/volumeLayout.js'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 740, height: 427 } })
  page.on('console', (m) => {
    if (m.text().startsWith('Bake ') || m.type() === 'error') console.log(m.text())
  })
  page.on('pageerror', (e) => console.error(e.message))
  await page.context().setOffline(true)
  await page.goto(pathToFileURL('Koenji.html').href + '?debug&quality=low&paused&noVisibility')
  await page.waitForFunction(() => window.station?.display, null, { timeout: 150000 })
  for (const zone of zones) {
    if (process.argv[2] && process.argv[2] !== zone.name) continue
    const src = await page.evaluate(async ({ name, size, step, origin, fine, columns }) => {
      const { scene, display } = window.station
      const renderer = display.renderer
      await renderer.setAnimationLoop(null)
      const device = renderer.backend.device
      if (!device) throw Error('WebGPU is required to bake light visibility')
      const tick = performance.now()
      const say = (msg) =>
        console.log('Bake ' + name + ' · ' + ((performance.now() - tick) * 0.001).toFixed(1) + 's · ' + msg)
      const [w, d, h] = size
      const span = size.map((v) => v * fine)
      const [a, b, c] = span
      const stride = [1, a, a * b]
      const voxels = new Uint32Array(Math.ceil((a * b * c) / 32))
      const scale = fine * step
      const A = [0, 0, 0],
        B = [0, 0, 0],
        C = [0, 0, 0]
      let total = 0
      // Project the triangle on its most face-on grid plane. Sub-cell
      // expansions catch thin walls, the nosings and the backs of signs.
      function voxelize() {
        const ax = B[0] - A[0],
          ay = B[1] - A[1],
          az = B[2] - A[2]
        const bx = C[0] - A[0],
          by = C[1] - A[1],
          bz = C[2] - A[2]
        const nx = Math.abs(ay * bz - az * by),
          ny = Math.abs(az * bx - ax * bz),
          nz = Math.abs(ax * by - ay * bx)
        const depth = nx > ny && nx > nz ? 0 : ny > nz ? 1 : 2
        const i = (depth + 1) % 3,
          j = (depth + 2) % 3
        const k0 = A[depth],
          k1 = B[depth],
          k2 = C[depth]
        if (Math.max(k0, k1, k2) < -1 || Math.min(k0, k1, k2) > span[depth]) return
        const x0 = A[i],
          x1 = B[i],
          x2 = C[i],
          y0 = A[j],
          y1 = B[j],
          y2 = C[j]
        const xd = x1 - x0,
          yd = y1 - y0,
          xe = x2 - x0,
          ye = y2 - y0
        const det = xd * ye - yd * xe
        if (Math.abs(det) < 0.78) return
        const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2) - 0.2)),
          maxX = Math.min(span[i] - 1, Math.ceil(Math.max(x0, x1, x2) + 0.2))
        const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2) - 0.2)),
          maxY = Math.min(span[j] - 1, Math.ceil(Math.max(y0, y1, y2) + 0.2))
        if (minX > maxX || minY > maxY) return
        total++
        const pad = 0.429 / Math.abs(det),
          left = pad * (Math.abs(xe) + Math.abs(ye)),
          right = pad * (Math.abs(xd) + Math.abs(yd)),
          top = pad * (Math.abs(x2 - x1) + Math.abs(y2 - y1))
        for (let y = minY; y <= maxY; y++)
          for (let x = minX; x <= maxX; x++) {
            const u = ((x - x0) * ye - (y - y0) * xe) / det
            const v = ((y - y0) * xd - (x - x0) * yd) / det
            if (u < -left || v < -right || u + v > 1 + top) continue
            const location = k0 + u * (k1 - k0) + v * (k2 - k0)
            const k = Math.floor(location)
            const offset = x * stride[i] + y * stride[j] + k * stride[depth]
            if (k >= 0 && k < span[depth]) voxels[offset >>> 5] |= 1 << (offset & 31)
            const next = offset + stride[depth]
            if (k >= -1 && k + 1 < span[depth]) voxels[next >>> 5] |= 1 << (next & 31)
          }
      }
      // Exclude moving parts, vehicles, decals, glass and fixture effects.
      // The baked visibility must not cast the silhouette of an open door
      // onto a closed one or leave the ghost of a departing train.
      const fixed = new Set([
        'Station concourse · 1F',
        'Public passage shops',
        '中二階 · transfer passage',
        '階段 · station stairs',
        'Glazed enclosure',
        'Slab and boarding lines',
        'Local canopy',
        'Canopy and structure',
        'Station maps and departure indicators',
        'Platform screen doors',
        'Local seating',
        'Seating, stairs and personal effects',
        'Drink displays and recycling',
        'Platform service room',
        'Down escalator',
        'Up escalator',
      ])
      scene.updateMatrixWorld(true)
      scene.traverse((o) => {
        if (
          !o.isMesh ||
          !fixed.has(o.parent.name) ||
          o.material.transparent ||
          o.material.isMeshBasicMaterial ||
          o.isInstancedMesh
        )
          return
        const m = o.matrixWorld.elements
        const g = o.geometry,
          p = g.attributes.position,
          index = g.index?.array
        const count = index ? index.length : p.count
        const read = (v, i) => {
          i = index ? index[i] : i
          const x = p.getX(i),
            y = p.getY(i),
            z = p.getZ(i)
          v[0] = (x * m[0] + y * m[4] + z * m[8] + m[12] - origin[0]) * scale - 0.5
          v[1] = (-x * m[2] - y * m[6] - z * m[10] - m[14] - origin[1]) * scale - 0.5
          v[2] = (x * m[1] + y * m[5] + z * m[9] + m[13] - origin[2]) * scale - 0.5
        }
        for (let i = 0; i < count; i += 3) {
          read(A, i)
          read(B, i + 1)
          read(C, i + 2)
          voxelize()
        }
      })
      say(total + ' opaque triangles, ' + voxels.byteLength + ' bytes occupancy')
      const code = `
        @group(0) @binding(0) var<storage,read> bits:array<u32>;
        @group(0) @binding(1) var<storage,read_write> result:array<f32>;
        @group(0) @binding(2) var<uniform> layer:u32;
        @group(0) @binding(3) var<storage,read> rays:array<vec4f>;
        fn trace(p:vec3f,dir:vec3f)->f32{
          var delta=1.55;
          for(var j=0u; j<72u; j++){
            let point=p+delta*dir;
            if(any(point<vec3f(0))||any(point>=vec3f(${a},${b},${c}))){break;}
            let q=vec3u(point);
            let idx=q.x+(q.y+q.z*${b}u)*${a}u;
            if((bits[idx>>5u]&(1u<<(idx&31u)))!=0u){
              return exp(-delta*${0.713 / scale});
            }
            delta+=1.16;
            if(delta>${scale * 3.1}){break;}
          }
          return 0.;
        }
        @compute @workgroup_size(8,8,1)
        fn main(@builtin(global_invocation_id) id:vec3u){
          let p=(vec3f(vec3u(id.xy,layer))+.5)*${fine}.;
          var obscurance=0.;
          for(var i=0u;i<96u;i++){
            let ray=rays[i];
            obscurance+=trace(p,ray.xyz)*ray.w;
          }
          result[id.x+id.y*${w}u]=obscurance/96.;
        }
      `
      const module = device.createShaderModule({ code })
      const info = await module.getCompilationInfo()
      for (const m of info.messages) if (m.type === 'error') throw Error(m.message + ' line ' + m.lineNum)
      const pipeline = await device.createComputePipelineAsync({
        layout: 'auto',
        compute: { module, entryPoint: 'main' },
      })
      const buffer = (size, usage) => device.createBuffer({ size, usage })
      const input = buffer(voxels.byteLength, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST)
      const out = buffer(w * d * 4, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC)
      const readback = buffer(w * d * 4, GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST)
      const level = buffer(16, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST)
      const rays = new Float32Array(96 * 4)
      for (let i = 0; i < 96; i++) {
        const t = i * 2.39996322973,
          y = (i + 0.5) / 48 - 1
        const r = Math.sqrt(1 - y * y)
        rays.set([Math.cos(t) * r, Math.sin(t) * r, y, 1 + y * 0.196], 4 * i)
      }
      const dirs = buffer(rays.byteLength, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST)
      const { queue } = device
      queue.writeBuffer(input, 0, voxels)
      queue.writeBuffer(dirs, 0, rays)
      const group = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [input, out, level, dirs].map((buffer, binding) => ({ binding, resource: { buffer } })),
      })
      const canvas = document.createElement('canvas')
      canvas.width = w * columns
      canvas.height = (d * h) / columns
      const ctx = canvas.getContext('2d', { alpha: false })
      const pixels = ctx.createImageData(w, d)
      for (let z = 0; z < h; z++) {
        queue.writeBuffer(level, 0, new Uint32Array([z]))
        const commands = device.createCommandEncoder()
        const pass = commands.beginComputePass()
        pass.setPipeline(pipeline)
        pass.setBindGroup(0, group)
        pass.dispatchWorkgroups(w / 8, d / 8)
        pass.end()
        commands.copyBufferToBuffer(out, 0, readback, 0, w * d * 4)
        queue.submit([commands.finish()])
        await readback.mapAsync(GPUMapMode.READ)
        const data = new Float32Array(readback.getMappedRange())
        const b = pixels.data
        for (let j = 0; j < data.length; j++) {
          b[4 * j] = b[4 * j + 1] = b[4 * j + 2] = data[j] * 255
          b[4 * j + 3] = 255
        }
        readback.unmap()
        ctx.putImageData(pixels, (z % columns) * w, Math.floor(z / columns) * d)
        if (!(z % 16)) say('tracing layer ' + (z + 1) + '/' + h)
      }
      for (const b of [input, out, readback, level, dirs]) b.destroy()
      const url = canvas.toDataURL('image/webp', 0.89)
      canvas.width = canvas.height = 1
      say('completed')
      return url
    }, zone)
    if (!src.startsWith('data:image/webp;base64,')) throw Error('WebP unavailable')
    const file = Buffer.from(src.split(',')[1], 'base64')
    writeFileSync('src/' + zone.name + '.webp', file)
    console.log('Wrote', file.length, 'bytes of baked occlusion')
  }
} finally {
  await browser.close()
}
