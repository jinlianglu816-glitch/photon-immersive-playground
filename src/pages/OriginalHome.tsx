import { useState } from 'react'
import AiConvert from '@/components/photon/AiConvert'
import CreatorCenter from '@/components/photon/CreatorCenter'
import Footer from '@/components/photon/Footer'
import Header from '@/components/photon/Header'
import Hero from '@/components/photon/Hero'
import PlaygroundDialog, { type PlaygroundAction } from '@/components/photon/PlaygroundDialog'
import '@/styles/cinema.css'

export default function OriginalHome() {
  const [playgroundAction, setPlaygroundAction] = useState<PlaygroundAction | null>(null)

  return (
    <div className="cinema-page">
      <Header onSignIn={() => setPlaygroundAction('sign-in')} />
      <main>
        <Hero />
        <CreatorCenter onStartCreating={() => setPlaygroundAction('creator')} />
        <div className="cinema-continuation">
          <AiConvert onGetStarted={() => setPlaygroundAction('ai-convert')} />
        </div>
      </main>
      <Footer />
      <PlaygroundDialog action={playgroundAction} onClose={() => setPlaygroundAction(null)} />
    </div>
  )
}
