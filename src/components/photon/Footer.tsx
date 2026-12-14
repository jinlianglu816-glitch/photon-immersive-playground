import { downloadLinks, footerLinks, socialLinks } from '@/data/links'

const socialLinkClass =
  'flex h-10 w-10 items-center justify-center rounded-lg text-[#6B7280] transition-colors hover:bg-black/5 hover:text-[#111111]'
const footerLinkClass =
  'text-[14px] leading-5 text-[#6B7280] transition-colors hover:text-[#111111]'

function DiscordIcon() {
  return (
    <svg viewBox="0 0 640 512" className="h-6 w-6" aria-hidden="true" fill="currentColor">
      <path d="M524.531,69.836a1.5,1.5,0,0,0-.764-.7A485.065,485.065,0,0,0,404.081,32.03a1.816,1.816,0,0,0-1.923.91,337.461,337.461,0,0,0-14.9,30.6,447.848,447.848,0,0,0-134.426,0,309.541,309.541,0,0,0-15.135-30.6,1.89,1.89,0,0,0-1.924-.91A483.689,483.689,0,0,0,116.085,69.137a1.712,1.712,0,0,0-.788.676C39.068,183.651,18.186,294.69,28.43,404.354a2.016,2.016,0,0,0,.765,1.375A487.666,487.666,0,0,0,176.02,479.918a1.9,1.9,0,0,0,2.063-.676A348.2,348.2,0,0,0,208.12,430.4a1.86,1.86,0,0,0-1.019-2.588,321.173,321.173,0,0,1-45.868-21.853,1.885,1.885,0,0,1-.185-3.126c3.082-2.309,6.166-4.711,9.109-7.137a1.819,1.819,0,0,1,1.9-.256c96.229,43.917,200.41,43.917,295.5,0a1.812,1.812,0,0,1,1.924.233c2.944,2.426,6.027,4.851,9.132,7.16a1.884,1.884,0,0,1-.162,3.126,301.407,301.407,0,0,1-45.89,21.83,1.875,1.875,0,0,0-1,2.611,391.055,391.055,0,0,0,30.014,48.815,1.864,1.864,0,0,0,2.063.7A486.048,486.048,0,0,0,610.7,405.729a1.882,1.882,0,0,0,.765-1.352C623.729,277.594,590.933,167.465,524.531,69.836ZM222.491,337.58c-28.972,0-52.844-26.587-52.844-59.239S193.056,219.1,222.491,219.1c29.665,0,53.306,26.82,52.843,59.239C275.334,310.993,251.924,337.58,222.491,337.58Zm195.38,0c-28.971,0-52.843-26.587-52.843-59.239S388.437,219.1,417.871,219.1c29.667,0,53.307,26.82,52.844,59.239C470.715,310.993,447.538,337.58,417.871,337.58Z" />
    </svg>
  )
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 576 512" className="h-6 w-6" aria-hidden="true" fill="currentColor">
      <path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 512 512" className="h-6 w-6" aria-hidden="true" fill="currentColor">
      <path d="M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="w-full bg-[#F9FAFB] px-6 pb-7 pt-12 md:px-10 md:pb-8 md:pt-20">
      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-12 md:gap-16">
        <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between md:gap-24">
          <div className="flex w-full flex-col gap-[18px] md:max-w-[26rem] md:gap-6">
            <a className="flex w-fit items-center gap-2" aria-label="Photon home" href="./">
              <img src="./assets/photon-logo.svg" alt="" className="h-6 w-[39px]" />
              <span className="font-funnel-sans text-[21px] font-medium leading-7 tracking-[0.09em] text-[#111111]">
                PHOTON
              </span>
            </a>
            <p className="max-w-full text-[14px] leading-5 text-[#6B7280] md:max-w-[22.875rem] md:text-[16px] md:leading-6">
              Create, share, and explore spatial videos.
            </p>
            <div className="flex items-center gap-2">
              <a href={socialLinks.discord} target="_blank" rel="noopener noreferrer" aria-label="Join Discord community" className={socialLinkClass}>
                <DiscordIcon />
              </a>
              <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" aria-label="Visit Photon on YouTube" className={socialLinkClass}>
                <YoutubeIcon />
              </a>
              <a href={socialLinks.x} target="_blank" rel="noopener noreferrer" aria-label="Visit Photon on X" className={socialLinkClass}>
                <XIcon />
              </a>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-6 gap-y-11 md:flex md:gap-x-20 lg:gap-x-24">
            <div className="flex min-w-0 flex-col gap-5 md:w-[10.5rem] md:gap-5">
              <h2 className="text-[14px] font-medium leading-5 text-[#111111] md:text-[16px] md:leading-6">Download</h2>
              <div className="flex flex-col gap-4 md:gap-[18px]">
                {downloadLinks.map((link) => (
                  <a key={link.platform} href={link.href} target="_blank" rel="noopener noreferrer" className={footerLinkClass}>
                    {link.platform}
                  </a>
                ))}
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-5 md:w-[10.5rem] md:gap-5">
              <h2 className="text-[14px] font-medium leading-5 text-[#111111] md:text-[16px] md:leading-6">Explore</h2>
              <div className="flex flex-col gap-4 md:gap-[18px]">
                <a className={footerLinkClass} href={footerLinks.blog} target="_blank" rel="noopener noreferrer">Blog</a>
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-5 md:w-[10.5rem] md:gap-5">
              <h2 className="text-[14px] font-medium leading-5 text-[#111111] md:text-[16px] md:leading-6">Legal</h2>
              <div className="flex flex-col gap-4 md:gap-[18px]">
                <a href={footerLinks.privacy} target="_blank" rel="noopener noreferrer" className={footerLinkClass}>Privacy Policy</a>
                <a href={footerLinks.terms} target="_blank" rel="noopener noreferrer" className={footerLinkClass}>Terms of Service</a>
              </div>
            </div>
          </nav>
        </div>
        <p className="text-center text-[12px] leading-5 text-[#9CA3AF] md:text-[14px]">
          © 2026 Interdime Inc. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
