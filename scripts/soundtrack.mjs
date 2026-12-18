// Render the production Web Audio graph along the same camera and timetable
// as the image sequence. No microphone, device capture or real-time playback.
export async function soundtrack(page, duration, start = 0, fixed = null) {
  const encoded = await page.evaluate(
    async ({ duration, start, fixed }) => {
      const rate = 48000
      const n = Math.round(rate * duration)
      const ctx = new OfflineAudioContext(2, n, rate)
      const mixer = station.makeMix(ctx, await station.recordings(ctx))
      for (let i = 0; i < duration * 60; i++) {
        const at = i / 60
        const t = at + start
        const pose = Array.isArray(fixed) ? fixed[i] : fixed || station.tourPose(t)
        const clock = pose.clock ?? t
        mixer.update(clock, station.traffic(clock), pose, at, t)
      }
      mixer.master.gain.setValueAtTime(0.86, duration - 0.42)
      mixer.master.gain.linearRampToValueAtTime(0, duration - 0.03)
      const buffer = await ctx.startRendering()
      const pcm = new Int16Array(n * 2)
      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch)
        for (let i = 0; i < n; i++) {
          pcm[2 * i + ch] = Math.round(32767 * Math.min(1, Math.max(-1, data[i])))
        }
      }
      const bytes = new Uint8Array(pcm.buffer)
      let str = ''
      for (let i = 0; i < bytes.length; i += 16384)
        str += String.fromCharCode(...bytes.subarray(i, i + 16384))
      return btoa(str)
    },
    { duration, start, fixed },
  )
  return Buffer.from(encoded, 'base64')
}

// The browser supplies AAC-LC packets and the AudioSpecificConfig used in
// the MP4 sample entry. Keep the PCM and encoder off the live audio device.
export async function encodeAAC(page, pcm) {
  const track = await page.evaluate(async (content) => {
    const config = { codec: 'mp4a.40.2', bitrate: 160000, numberOfChannels: 2, sampleRate: 48000 }
    if (!window.AudioEncoder || !(await AudioEncoder.isConfigSupported(config)).supported) {
      throw new Error('This export needs a browser with AAC-LC audio encoding support.')
    }
    const packets = []
    let description, failure
    const base64 = (bytes) => btoa(String.fromCharCode(...bytes))
    const encoder = new AudioEncoder({
      output(packet, meta) {
        const bytes = new Uint8Array(packet.byteLength)
        packet.copyTo(bytes)
        packets.push(base64(bytes))
        const asc = meta?.decoderConfig?.description
        if (asc) description = base64(new Uint8Array(asc))
      },
      error(e) {
        failure = e
      },
    })
    encoder.configure(config)
    const raw = atob(content)
    const samples = raw.length / 4
    const bytes = new Uint8Array(Math.ceil(samples / 1024) * 4096)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    for (let i = 0; i < samples; i += 1024) {
      while (!failure && encoder.encodeQueueSize > 16) await new Promise((r) => setTimeout(r, 4))
      if (failure) throw failure
      const frame = new AudioData({
        format: 's16',
        sampleRate: 48000,
        numberOfFrames: 1024,
        numberOfChannels: 2,
        timestamp: Math.round((i * 1e6) / 48000),
        data: bytes.subarray(4 * i, 4 * i + 4096),
      })
      encoder.encode(frame)
      frame.close()
    }
    await encoder.flush()
    encoder.close()
    if (failure) throw failure
    if (packets.length < Math.floor(samples / 1024)) throw new Error('Incomplete AAC stream')
    return { packets, description, samples }
  }, pcm.toString('base64'))
  return {
    packets: track.packets.map((packet) => Buffer.from(packet, 'base64')),
    asc: track.description ? Buffer.from(track.description, 'base64') : Buffer.from([0x11, 0x90]),
    samples: track.samples,
  }
}
