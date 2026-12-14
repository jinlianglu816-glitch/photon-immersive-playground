interface CreatorCenterProps { onStartCreating: () => void }

export default function CreatorCenter({ onStartCreating }: CreatorCenterProps) {
  return (
    <section id="creator-center" className="cinema-creator" aria-labelledby="cinema-creator-title">
      <div className="cinema-creator-inner">
        <figure className="cinema-creator-visual">
          <img src="./assets/laptop.png" alt="Photon Creator Center with your profile and published spatial videos"
            width="2140" height="1193" loading="lazy" />
        </figure>
        <div className="cinema-creator-copy">
          <h2 id="cinema-creator-title">Become Creator</h2>
          <p className="cinema-creator-intro">Share your favorite moment and grow your audience.</p>
          <ul><li>Convert 2D videos to 3D with AI</li><li>Upload spatial videos directly</li></ul>
          <button type="button" onClick={onStartCreating} className="cinema-create-button">Get started</button>
        </div>
      </div>
    </section>
  )
}
