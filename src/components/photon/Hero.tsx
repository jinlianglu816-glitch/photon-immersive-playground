import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { downloadLinks } from '@/data/links'

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const media = video.current
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncPreference = () => {
      setReduceMotion(preference.matches)
      if (preference.matches) media?.pause()
      else media?.play().catch(() => {})
    }
    syncPreference()
    preference.addEventListener('change', syncPreference)
    return () => preference.removeEventListener('change', syncPreference)
  }, [])

  useEffect(() => {
    const section = root.current
    if (!section || reduceMotion) return
    let frame = 0
    let visible = true
    let pointerX = 0
    let pointerY = 0
    const paint = () => {
      frame = 0
      const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / section.offsetHeight))
      section.style.setProperty('--scene-scroll-y', `${progress * 18}px`)
      section.style.setProperty('--scene-scroll-scale', `${1 + progress * 0.035}`)
      section.style.setProperty('--copy-scroll-y', `${progress * -28}px`)
      section.style.setProperty('--copy-opacity', `${Math.max(0, 1 - progress * 1.5)}`)
      section.style.setProperty('--scene-pointer-x', `${pointerX * -6}px`)
      section.style.setProperty('--scene-pointer-y', `${pointerY * -4}px`)
      section.style.setProperty('--rim-pointer-x', `${pointerX * 2}px`)
      section.style.setProperty('--rim-pointer-y', `${pointerY * 1.5}px`)
    }
    const queuePaint = () => { if (!frame && visible) frame = requestAnimationFrame(paint) }
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const bounds = section.getBoundingClientRect()
      pointerX = (event.clientX - bounds.left) / bounds.width - 0.5
      pointerY = (event.clientY - bounds.top) / bounds.height - 0.5
      queuePaint()
    }
    const onPointerLeave = () => { pointerX = 0; pointerY = 0; queuePaint() }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) queuePaint()
    })
    observer.observe(section)
    window.addEventListener('scroll', queuePaint, { passive: true })
    section.addEventListener('pointermove', onPointerMove, { passive: true })
    section.addEventListener('pointerleave', onPointerLeave)
    paint()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', queuePaint)
      section.removeEventListener('pointermove', onPointerMove)
      section.removeEventListener('pointerleave', onPointerLeave)
      for (const name of ['--scene-scroll-y', '--scene-scroll-scale', '--copy-scroll-y', '--copy-opacity', '--scene-pointer-x', '--scene-pointer-y', '--rim-pointer-x', '--rim-pointer-y']) section.style.removeProperty(name)
    }
  }, [reduceMotion])

  async function togglePlayback() {
    const media = video.current
    if (!media) return
    if (media.paused) await media.play().catch(() => {})
    else media.pause()
  }

  return (
    <section ref={root} className="cinema-hero" aria-labelledby="cinema-hero-title">
      <div className="cinema-scene-parallax" aria-hidden="true">
        <div className={`cinema-scene-breathe${isPlaying ? '' : ' is-paused'}`}>
          <video ref={video} autoPlay={!reduceMotion} muted loop playsInline poster="./assets/demo-poster.webp" preload="auto"
            onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} className="cinema-scene-video">
            <source src="./assets/demo.mp4" type="video/mp4" />
          </video>
        </div>
      </div>
      <div className="cinema-scene-shade" aria-hidden="true" />
      <div className="cinema-scene-rim" aria-hidden="true" />
      <div className="cinema-hero-inner">
        <div className="cinema-hero-copy">
          <h1 id="cinema-hero-title"><span>Create, Share</span>{' '}<span>and Explore</span>{' '}<span>Spatial Videos</span></h1>
          <p>Photon: a community for creating and exploring immersive video.</p>
          <div className="cinema-downloads" aria-label="Download Photon">
            {downloadLinks.map((link) => (
              <a key={link.platform} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Download Photon for ${link.platform}`}>
                <img src={link.badge} alt={link.badgeAlt} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <button type="button" className="cinema-playback" onClick={togglePlayback} aria-label={isPlaying ? 'Pause scene' : 'Play scene'}>
        {isPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
        <span>{isPlaying ? 'Pause scene' : 'Play scene'}</span>
      </button>
    </section>
  )
}
