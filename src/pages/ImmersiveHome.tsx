import { useState } from 'react'
import ImmersiveCreatorCenter from '@/components/immersive/ImmersiveCreatorCenter'
import Footer from '@/components/photon/Footer'
import PlaygroundDialog, { type PlaygroundAction } from '@/components/photon/PlaygroundDialog'
import ImmersiveHeader from '@/components/immersive/ImmersiveHeader'
import ImmersiveHero from '@/components/immersive/ImmersiveHero'
import SpatialTheater from '@/components/immersive/SpatialTheater'
import '@/styles/immersive.css'
import '@/styles/immersive-split.css'
import '@/styles/hero-v003.css'
import '@/styles/hero-v004.css'
import '@/styles/hero-v001.css'
import '@/styles/ocean-depth.css'
import '@/styles/creator-journey.css'
import '@/styles/fluidity.css'

export default function ImmersiveHome() {
  const [playgroundAction, setPlaygroundAction] = useState<PlaygroundAction | null>(null)

  return (
    <div className="immersive-page immersive-split-page min-h-screen bg-[#03050b]">
      <ImmersiveHeader onTryCreator={() => setPlaygroundAction('creator')} />
      <main>
        <ImmersiveHero />
        <SpatialTheater />
        <div className="immersive-creator-bridge">
          <ImmersiveCreatorCenter onTryCreator={() => setPlaygroundAction('creator')} />
        </div>
      </main>
      <Footer />
      <PlaygroundDialog action={playgroundAction} onClose={() => setPlaygroundAction(null)} />
    </div>
  )
}
