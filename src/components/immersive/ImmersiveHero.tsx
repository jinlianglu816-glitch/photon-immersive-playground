import { useLayoutEffect, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SpatialReconstruction from '@/components/immersive/SpatialReconstruction'
import OceanDepthScene from '@/components/immersive/OceanDepthScene'

gsap.registerPlugin(ScrollTrigger)

type HeroVersion = '001' | '002' | '003' | '004'
const HERO_VERSION: HeroVersion = '001'
const heroImages = {
  '001': './assets/hero-v001-whale.webp',
  '002': './assets/hero-v002-creator.webp',
}

export default function ImmersiveHero() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({ scrollTrigger: { trigger: element, start: 'top top', end: 'bottom top', scrub: 0.7 } })
        .to('[data-intro-copy]', { y: -28, opacity: 0, ease: 'none' }, 0)
        .to('[data-intro-cue]', { opacity: 0, duration: 0.35, ease: 'none' }, 0)
        .to('[data-intro-far]', { y: 32, scale: HERO_VERSION === '001' ? 1.015 : 1.035, ease: 'none' }, 0)
      if (HERO_VERSION === '001') {
        timeline
          .to('[data-ocean-background]', { scale: 1.025, y: 8, ease: 'none' }, 0)
          .to('[data-ocean-subject]', { scale: 1.055, x: -14, y: -12, ease: 'none' }, 0)
          .to('[data-ocean-light]', { x: -20, y: 8, opacity: .5, ease: 'none' }, 0)
          .to('[data-ocean-particles="far"]', { y: -18, ease: 'none' }, 0)
          .to('[data-ocean-particles="mid"]', { x: -10, y: -38, opacity: .24, ease: 'none' }, 0)
          .to('[data-ocean-particles="near"]', { x: -24, y: -64, opacity: 0, ease: 'none' }, 0)
      }
      if (HERO_VERSION === '004') {
        timeline
          .to('[data-depth-rear]', { y: 34, ease: 'none' }, 0)
          .to('[data-depth-front]', { y: -28, ease: 'none' }, 0)
          .to('[data-depth-mid]', { y: 6, ease: 'none' }, 0)
      }
    }, element)
    return () => motion.revert()
  }, [])

  return (
    <section id="immersive-intro" ref={root} className={`immersive-intro intro-version-${HERO_VERSION}`} aria-labelledby="immersive-hero-title">
      <div className="intro-environment" aria-hidden="true">
        {HERO_VERSION === '004' ? (
          <SpatialReconstruction />
        ) : HERO_VERSION === '003' ? (
          <div data-intro-far className="intro-far intro-spatial-field">
            <div className="field-aperture">
              <svg viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" role="presentation">
                <defs>
                  <radialGradient id="photon-field-depth" cx="50%" cy="8%" r="78%">
                    <stop offset="0" stopColor="#8d99ad" stopOpacity=".13" />
                    <stop offset=".52" stopColor="#465063" stopOpacity=".055" />
                    <stop offset="1" stopColor="#111722" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="photon-field-face" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#c7cfdd" stopOpacity=".24" />
                    <stop offset=".46" stopColor="#7d889c" stopOpacity=".085" />
                    <stop offset="1" stopColor="#303948" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="photon-field-rim" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#7c8799" stopOpacity=".04" />
                    <stop offset=".56" stopColor="#d4dbea" stopOpacity=".68" />
                    <stop offset="1" stopColor="#7c8799" stopOpacity=".06" />
                  </linearGradient>
                </defs>
                <g transform="rotate(-11 720 610)">
                  <ellipse className="field-depth" cx="720" cy="610" rx="650" ry="238" />
                  <path className="field-far-rim" d="M70 610a650 238 0 0 1 1300 0" />
                  <path className="field-face" d="M70 610a650 238 0 0 0 1300 0" />
                  <path className="field-near-rim" d="M70 610a650 238 0 0 0 1300 0" />
                  <path className="field-contour field-contour-one" d="M242 610a478 166 0 0 0 956 0" />
                  <path className="field-contour field-contour-two" d="M382 610a338 104 0 0 0 676 0" />
                </g>
              </svg>
            </div>
          </div>
        ) : HERO_VERSION === '001' ? (
          <OceanDepthScene />
        ) : (
          <div data-intro-far className="intro-far">
            <img src={heroImages[HERO_VERSION]} alt="" className="intro-landscape" fetchPriority="high" />
          </div>
        )}
        <div className="intro-atmosphere" />
        <div className="intro-vignette" />
      </div>
      <div className="intro-content">
        <div data-intro-copy className="intro-copy">
          <h1 id="immersive-hero-title">
            <span className="intro-title-opening"><span>Create, Share</span>{' '}<span>and Explore</span></span>{' '}
            <span className="intro-title-subject">Spatial Videos</span>
          </h1>
          <p>A community for creating, sharing, and exploring spatial videos.</p>
        </div>
      </div>
      <a data-intro-cue href="#spatial-theater" className="intro-scroll-cue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:opacity-70" aria-label="Scroll to the spatial video">
        <span>Scroll to explore</span><ChevronDown size={17} strokeWidth={1.4} aria-hidden="true" />
      </a>
    </section>
  )
}
