import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function SpatialTheater() {
  const root = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-spatial-stage]', { scale: 0.92, y: 28, rotateX: 2, opacity: 0.65 }, {
        scale: 1, y: 0, rotateX: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: element, start: 'top bottom', end: 'top top', scrub: 0.65 },
      })
      gsap.fromTo('[data-spatial-atmosphere]', { y: -16 }, {
        y: 16, ease: 'none', scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
      })
    }, element)
    return () => motion.revert()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false
    const updatePlayback = () => {
      if (inView && !document.hidden && !preference.matches) video.play().catch(() => {})
      else video.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      updatePlayback()
    }, { threshold: 0, rootMargin: '120px 0px' })
    observer.observe(video)
    video.addEventListener('canplay', updatePlayback)
    preference.addEventListener('change', updatePlayback)
    document.addEventListener('visibilitychange', updatePlayback)
    return () => {
      observer.disconnect()
      video.removeEventListener('canplay', updatePlayback)
      preference.removeEventListener('change', updatePlayback)
      document.removeEventListener('visibilitychange', updatePlayback)
      video.pause()
    }
  }, [])

  return (
    <section id="spatial-theater" ref={root} className="spatial-theater" aria-labelledby="spatial-theater-title">
      <h2 id="spatial-theater-title" className="sr-only">Spatial Videos</h2>
      <div className="spatial-theater-environment" aria-hidden="true">
        <img data-spatial-atmosphere src="./assets/immersive-lagoon.webp" alt="" />
        <div className="spatial-theater-shade" />
      </div>
      <div className="spatial-theater-content">
        <div data-spatial-stage className="spatial-stage">
          <img className="spatial-stage-media" src="./assets/demo-poster.webp" alt="" aria-hidden="true" />
          <video ref={videoRef} autoPlay muted loop playsInline preload="metadata" poster="./assets/demo-poster.webp"
            aria-label="Photon spatial video preview" className="spatial-stage-media">
            <source src="./assets/demo.mp4" type="video/mp4" />
          </video>
          <div className="spatial-stage-edge" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
