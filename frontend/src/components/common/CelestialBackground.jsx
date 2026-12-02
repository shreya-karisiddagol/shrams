import { useEffect, useRef } from 'react'

const GOLD = '246, 206, 134'
const CYAN = '105, 221, 246'
const VIOLET = '169, 155, 255'

export default function CelestialBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }

    const onPointer = (event) => {
      pointer.tx = event.clientX / window.innerWidth
      pointer.ty = event.clientY / window.innerHeight
      root.style.setProperty('--mx', `${event.clientX}px`)
      root.style.setProperty('--my', `${event.clientY}px`)
    }

    let width = 0
    let height = 0
    let dpr = 1
    let particles = []
    let embers = []
    let frame = 0
    let last = 0
    let raf = 0

    const buildParticles = () => {
      const density = width < 720 ? 34 : width < 1280 ? 62 : 88
      particles = Array.from({ length: density }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.3 + 0.35,
        vx: (Math.random() - 0.5) * 0.08,
        vy: -(Math.random() * 0.16 + 0.03),
        a: Math.random() * 0.4 + 0.16,
        tone: Math.random() > 0.62 ? CYAN : Math.random() > 0.9 ? VIOLET : GOLD,
        tw: Math.random() * Math.PI * 2,
      }))
      embers = Array.from({ length: width < 720 ? 10 : 20 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.1 + 0.4,
        vy: -(Math.random() * 0.3 + 0.12),
        drift: (Math.random() - 0.5) * 0.18,
        a: Math.random() * 0.5 + 0.2,
        phase: Math.random() * Math.PI * 2,
      }))
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      buildParticles()
    }

    const ribbon = (time, index) => {
      const baseY = height * (0.2 + index * 0.16)
      const amplitude = height * (0.055 + index * 0.012)
      const mouseShift = (pointer.y - 0.5) * 34 * (index + 1)
      const gradient = ctx.createLinearGradient(0, 0, width, 0)
      const tone = index === 1 ? CYAN : index === 2 ? VIOLET : GOLD
      gradient.addColorStop(0, `rgba(${tone}, 0)`)
      gradient.addColorStop(0.24, `rgba(${tone}, 0.24)`)
      gradient.addColorStop(0.52, `rgba(${tone}, 0.42)`)
      gradient.addColorStop(0.78, `rgba(${tone}, 0.18)`)
      gradient.addColorStop(1, `rgba(${tone}, 0)`)

      ctx.beginPath()
      ctx.strokeStyle = gradient
      ctx.lineWidth = index === 0 ? 1.25 : 0.9
      ctx.shadowColor = `rgba(${tone}, 0.5)`
      ctx.shadowBlur = 26
      for (let x = -40; x <= width + 40; x += 26) {
        const progress = x / Math.max(width, 1)
        const wave =
          Math.sin(x * 0.0021 + time * 0.00016 + index * 1.4) * amplitude +
          Math.sin(x * 0.0008 - time * 0.0001 + index) * amplitude * 0.45
        const y = baseY + wave + mouseShift * Math.sin(progress * Math.PI)
        if (x === -40) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.shadowBlur = 0
    }

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height)
      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04

      for (let i = 0; i < 3; i += 1) ribbon(time, i)

      particles.forEach((p) => {
        p.x += p.vx + (pointer.x - 0.5) * 0.04
        p.y += p.vy
        p.tw += 0.015
        if (p.y < -8) { p.y = height + 8; p.x = Math.random() * width }
        if (p.x < -8) p.x = width + 8
        if (p.x > width + 8) p.x = -8
        const alpha = p.a * (0.62 + Math.sin(p.tw) * 0.38)
        ctx.beginPath()
        ctx.fillStyle = `rgba(${p.tone}, ${alpha})`
        ctx.shadowColor = `rgba(${p.tone}, 0.55)`
        ctx.shadowBlur = 8
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      })

      embers.forEach((e) => {
        e.y += e.vy
        e.x += e.drift + Math.sin(time * 0.0007 + e.phase) * 0.12
        if (e.y < -10) { e.y = height + 10; e.x = Math.random() * width }
        const flicker = 0.55 + Math.sin(time * 0.004 + e.phase) * 0.45
        ctx.beginPath()
        ctx.fillStyle = `rgba(${GOLD}, ${e.a * flicker})`
        ctx.shadowColor = `rgba(${GOLD}, 0.8)`
        ctx.shadowBlur = 12
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.shadowBlur = 0
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointer, { passive: true })

    if (reduce) {
      draw(0)
    } else {
      const loop = (time) => {
        raf = requestAnimationFrame(loop)
        if (time - last < 33) return
        last = time
        draw(time)
        frame += 1
      }
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[#03040a]" />
      <div className="absolute inset-0 bg-[radial-gradient(1100px_680px_at_8%_-10%,rgba(246,206,134,0.12),transparent_60%),radial-gradient(900px_620px_at_100%_2%,rgba(105,221,246,0.075),transparent_62%),radial-gradient(900px_700px_at_50%_115%,rgba(169,155,255,0.10),transparent_66%)]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-80" />
      <div className="absolute left-1/2 top-0 h-[520px] w-[min(1100px,140vw)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(255,228,176,0.10),transparent_65%)]" />
      <div className="absolute -left-40 top-1/3 h-[440px] w-[440px] rounded-full bg-primary-500/[0.045] blur-[120px]" />
      <div className="absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full bg-warden-500/[0.045] blur-[120px]" />
      <div className="noise-layer absolute inset-0" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,4,10,0)_0%,rgba(3,4,10,0.28)_72%,rgba(3,4,10,0.62)_100%)]" />
    </div>
  )
}
