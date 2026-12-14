import { useEffect, useState, type KeyboardEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import CreatorComparison from '@/components/immersive/CreatorComparison'
import VR180Preview from '@/components/immersive/VR180Preview'

const stages = [
  { id: 'create', number: '01', label: 'Create' },
  { id: 'publish', number: '02', label: 'Publish' },
] as const

type StageId = (typeof stages)[number]['id']
type CreateMode = 'convert' | 'spatial' | 'vr180'

const createModes: { id: CreateMode; label: string; description: string }[] = [
  { id: 'convert', label: '2D to 3D', description: 'Turn existing videos into spatial stories.' },
  { id: 'spatial', label: 'Native 3D', description: 'Keep the depth captured in your original footage.' },
  { id: 'vr180', label: 'VR180', description: 'Bring viewers into a full 180° scene.' },
]

interface ImmersiveCreatorCenterProps {
  onTryCreator: () => void
}

export default function ImmersiveCreatorCenter({ onTryCreator }: ImmersiveCreatorCenterProps) {
  const [activeStage, setActiveStage] = useState<StageId>('create')
  const [createMode, setCreateMode] = useState<CreateMode>('convert')

  useEffect(() => {
    const publishImage = new Image()
    publishImage.src = './assets/publish-macbook.webp'
  }, [])

  function handleStageKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = stages.findIndex((stage) => stage.id === activeStage)
    let nextIndex = currentIndex

    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % stages.length
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + stages.length) % stages.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = stages.length - 1
    else return

    event.preventDefault()
    const nextStage = stages[nextIndex].id
    setActiveStage(nextStage)
    document.getElementById(`creator-tab-${nextStage}`)?.focus()
  }

  return (
    <>
      <section className="creator-studio" aria-labelledby="immersive-creator-title">
        <div className="studio-header">
          <div className="studio-heading">
            <h2 id="immersive-creator-title">Photon Creator Center</h2>
            <p className="studio-heading-description">Create, publish, and earn from your spatial stories.</p>
          </div>

          <div className="studio-tabs" role="tablist" aria-label="Creator workflow">
            {stages.map((stage) => (
              <button
                key={stage.id}
                id={`creator-tab-${stage.id}`}
                type="button"
                role="tab"
                aria-selected={activeStage === stage.id}
                aria-controls="creator-stage-panel"
                tabIndex={activeStage === stage.id ? 0 : -1}
                className="creator-stage-tab"
                onClick={() => setActiveStage(stage.id)}
                onKeyDown={handleStageKeyDown}
              >
                <span>{stage.number}</span>
                {stage.label}
              </button>
            ))}
          </div>
        </div>

        <div
          id="creator-stage-panel"
          className="studio-layout"
          role="tabpanel"
          aria-labelledby={`creator-tab-${activeStage}`}
        >
          <div className={`studio-visual studio-visual-${activeStage}`}>
            {activeStage === 'create' && createMode === 'convert' && <CreatorComparison />}
            {activeStage === 'create' && createMode === 'spatial' && (
              <div className="studio-spatial-scene">
                <img
                  className="studio-create-image"
                  src="./assets/creator-native3d.webp"
                  alt="Native 3D video with a dog stepping beyond the screen toward the viewer"
                  width="1152"
                  height="864"
                  loading="lazy"
                />
              </div>
            )}
            {activeStage === 'create' && createMode === 'vr180' && <VR180Preview />}
            {activeStage === 'publish' && (
              <img
                className="studio-stage-image"
                src="./assets/publish-macbook.webp"
                alt="Photon Creator Center dashboard displayed on a MacBook Pro"
                width="1600"
                height="1200"
                loading="lazy"
              />
            )}
          </div>

          <div className="studio-copy">
            {activeStage === 'create' ? (
              <>
                <h3>Start with the footage you have.</h3>
                <div className="creation-formats" role="group" aria-label="Creation formats">
                  {createModes.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      className="creation-format"
                      aria-pressed={createMode === mode.id}
                      onClick={() => setCreateMode(mode.id)}
                    >
                      <span className="creation-format-text">
                        <strong>{mode.label}</strong>
                        <small>{mode.description}</small>
                      </span>
                      <ArrowUpRight strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h3>Share your work with the Photon community.</h3>
                <p className="studio-description">Publish your spatial videos and showcase them on your creator profile.</p>
                <button type="button" className="studio-creator-cta photon-outline-button" onClick={onTryCreator}>
                  Start Creating
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="creator-earn" aria-labelledby="creator-earn-title">
        <div className="earn-step"><span>03</span><p>Earn</p></div>
        <div className="earn-panel">
          <div className="earn-copy">
            <h2 id="creator-earn-title">Turn audience engagement into weekly rewards.</h2>
            <p className="earn-reward">
              <strong>USD 100,000</strong>
            </p>
            <p className="earn-description">In 2027, Photon is increasing the Creator Incentive Program’s reward pool to support more 3D video creators.</p>
            <a
              className="earn-learn-more photon-outline-button"
              href="https://photon-xr.com/blog/photon-creator-incentive-program/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Learn more
              <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
            </a>
          </div>
          <div className="earn-media">
            <img
              src="./assets/incentive-program.png"
              alt="Photon Creator Incentive Program"
              width="3200"
              height="1800"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </>
  )
}
