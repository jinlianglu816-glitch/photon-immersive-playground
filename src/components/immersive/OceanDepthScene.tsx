const particleGroups = ['far', 'mid', 'near'] as const

export default function OceanDepthScene() {
  return (
    <div data-intro-far className="intro-far ocean-depth-scene">
      <img
        data-ocean-background
        className="ocean-layer ocean-background"
        src="./assets/hero-v001-ocean-background.webp"
        alt=""
        width="2048"
        height="1072"
        fetchPriority="high"
      />
      <div data-ocean-light className="ocean-layer ocean-light" />
      <img
        data-ocean-subject
        className="ocean-layer ocean-subject"
        src="./assets/hero-v001-whale-subject.webp"
        alt=""
        width="2048"
        height="1072"
        fetchPriority="high"
      />
      {particleGroups.map((group) => (
        <div key={group} data-ocean-particles={group} className={`ocean-layer ocean-particles ocean-particles-${group}`}>
          <span /><span /><span />
        </div>
      ))}
    </div>
  )
}
