import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { downloadLinks } from '@/data/links'

interface ImmersiveHeaderProps {
  onTryCreator: () => void
}

export default function ImmersiveHeader({ onTryCreator }: ImmersiveHeaderProps) {
  const headerRef = useRef<HTMLElement>(null)
  const [onLight, setOnLight] = useState(false)

  useEffect(() => {
    let frame = 0

    function updateTheme() {
      frame = 0
      const header = headerRef.current
      if (!header) return
      const bounds = header.getBoundingClientRect()
      const x = Math.min(window.innerWidth - 1, Math.max(0, bounds.left + bounds.width / 2))
      const y = Math.min(window.innerHeight - 1, bounds.bottom + 1)
      const elementBelow = document.elementFromPoint(x, y)
      setOnLight(Boolean(elementBelow?.closest('.immersive-creator-bridge')))
    }

    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(updateTheme)
    }

    updateTheme()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [])

  return (
    <header
      ref={headerRef}
      className={`immersive-nav${onLight ? ' immersive-nav-on-light' : ''} fixed left-1/2 top-3 z-30 flex h-16 w-[calc(100%-1.5rem)] max-w-[82rem] -translate-x-1/2 items-center justify-between gap-2 rounded-2xl px-3 sm:top-5 sm:h-[4.25rem] sm:gap-4 sm:px-6`}
    >
      <a
        href="./"
        aria-label="Photon home"
        className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        <img src="./assets/photon-logo.svg" alt="" className="h-6 w-[39px]" />
        <span className="immersive-brand font-funnel-sans text-[21px] font-medium tracking-[0.09em] text-[#f3f5fb]">
          PHOTON
        </span>
      </a>
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label="Start Creating"
          onClick={onTryCreator}
          className="immersive-try-creator flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl px-3 font-jost text-sm font-medium sm:px-4 sm:text-[15px]"
        >
          <span>Start Creating</span>
        </button>
        <a
          href={downloadLinks[0].href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Download Photon on Meta Quest"
          className="immersive-download flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-3 font-jost text-sm font-medium sm:px-4 sm:text-[15px]"
        >
          <Download size={16} strokeWidth={1.7} aria-hidden="true" />
          <span className="immersive-download-short">Meta Quest</span>
          <span className="immersive-download-full">Download Photon on Meta Quest</span>
        </a>
      </div>
    </header>
  )
}
