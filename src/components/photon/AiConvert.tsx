interface AiConvertProps {
  onGetStarted: () => void
}

export default function AiConvert({ onGetStarted }: AiConvertProps) {
  return (
    <section className="photon-ai-section mx-auto w-full max-w-[90rem] py-24">
      <h2 className="text-center font-jost text-[3.125rem] font-[500] text-gray-800 max-md:text-4xl">
        Convert Your Favorite Videos to 3D
      </h2>
      <div className="photon-ai-layout mt-16 flex flex-col items-start justify-center gap-20 max-md:items-center max-md:justify-center md:flex-row">
        <div className="order-2 md:order-none">
          <div className="relative flex flex-col items-start justify-center px-16 md:block md:px-0">
            <div className="w-full md:absolute md:left-[7.5rem] md:top-[5.9375rem] md:max-w-[22.5rem]">
              <h3 className="font-jost text-4xl font-[500] text-black md:text-[3rem]">AI Convert</h3>
              <p className="font-jost text-lg font-[400] text-gray-500 md:text-[1.5rem]">
                Photon lets you convert any video you enjoy into immersive 3D.
              </p>
              <button
                type="button"
                onClick={onGetStarted}
                className="mt-[3rem] inline-flex h-9 items-center justify-center gap-2 self-center whitespace-nowrap rounded-lg border border-black bg-transparent px-6 py-10 font-jost text-2xl font-medium text-black transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 md:px-6 md:py-6 md:text-[1.1rem] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"
              >
                Get Started <span className="ml-2 text-xl">&gt;</span>
              </button>
            </div>
            <img className="hidden md:block" src="./assets/ellipse_text_bg.png" alt="ellipse_text_bg" />
          </div>
        </div>

        <div className="relative aspect-video w-full max-w-[31.25rem] self-center overflow-hidden rounded-[1.25rem] bg-gray-100 shadow-video-xl">
          <img
            src="./assets/photon-ai-video-poster.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <video
            autoPlay
            muted
            loop
            playsInline
            aria-label="Photon AI video conversion preview"
            poster="./assets/photon-ai-video-poster.webp"
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover [&::-webkit-media-controls-start-playback-button]:hidden"
          >
            <source src="./assets/photon_ai_video.mp4" type="video/mp4" />
          </video>
        </div>
      </div>
    </section>
  )
}
