export const officialSite = 'https://photon-xr.com/'

export const downloadLinks = [
  {
    platform: 'Meta Quest',
    href: 'https://vr.meta.me/s/2jRzrDN56WDMKEi',
    badge: './assets/download_at_meta_quest.png',
    badgeAlt: 'Get it on Meta quest',
  },
  {
    platform: 'Vision Pro',
    href: 'https://apps.apple.com/us/app/photon-spatial-video-sharing/id6737469484?platform=vision',
    badge: './assets/download_at_vision_pro.png',
    badgeAlt: 'Get it on Vision Pro',
  },
  {
    platform: 'Galaxy XR',
    href: 'https://play.google.com/store/apps/details?id=io.interdime.photon',
    badge: './assets/download_at_galaxy_xr.png',
    badgeAlt: 'Get it on Galaxy XR',
  },
] as const

export const socialLinks = {
  discord: 'https://discord.com/invite/KdcpT6msXc',
  youtube: 'https://www.youtube.com/@PhotonXR',
  x: 'https://x.com/Photon3DVideos',
} as const

export const footerLinks = {
  blog: 'https://photon-xr.com/blog',
  privacy: 'https://interdime.io/privacy_policy',
  terms: 'https://interdime.io/terms_of_service',
} as const
