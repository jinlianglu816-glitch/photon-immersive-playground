import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { MoveHorizontal } from 'lucide-react'
import DepthCatScene, { catImageSrc } from '@/components/immersive/DepthCatScene'

const imageSrc = catImageSrc

export default function CreatorComparison() {
  const [position, setPosition] = useState(50)
  const activePointer = useRef<number | null>(null)

  function updatePosition(clientX: number, element: HTMLDivElement) {
    const bounds = element.getBoundingClientRect()
    const nextPosition = Math.round(((clientX - bounds.left) / bounds.width) * 100)
    setPosition(Math.min(100, Math.max(0, nextPosition)))
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    event.preventDefault()
    activePointer.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.querySelector('input')?.focus({ preventScroll: true })
    updatePosition(event.clientX, event.currentTarget)
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (activePointer.current !== event.pointerId) return
    updatePosition(event.clientX, event.currentTarget)
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    if (activePointer.current !== event.pointerId) return
    activePointer.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <div
      className="creator-comparison"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={() => { activePointer.current = null }}
    >
      <img
        className="comparison-flat"
        src={imageSrc}
        alt="A cat reaching toward the camera in a living room"
        width="1152"
        height="864"
        loading="lazy"
        draggable="false"
      />

      <div
        className="comparison-spatial"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        aria-hidden="true"
      >
        <DepthCatScene />
      </div>

      <span className="comparison-label comparison-label-left">2D</span>
      <span className="comparison-label comparison-label-right">3D</span>
      <div className="comparison-divider" style={{ left: `${position}%` }} aria-hidden="true">
        <span><MoveHorizontal strokeWidth={1.5} /></span>
      </div>

      <input
        className="comparison-range"
        type="range"
        min="0"
        max="100"
        step="1"
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label="Compare 2D and 3D depth"
        aria-valuetext={`${position}% 2D, ${100 - position}% 3D`}
      />
    </div>
  )
}
