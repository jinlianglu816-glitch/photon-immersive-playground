import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import VersionSwitcher from '@/components/VersionSwitcher'
import ImmersiveHome from '@/pages/ImmersiveHome'
import OriginalHome from '@/pages/OriginalHome'

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const version = searchParams.get('view') === 'original' ? 'original' : 'immersive'

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [version])

  const changeVersion = (nextVersion: 'original' | 'immersive') => {
    setSearchParams(nextVersion === 'original' ? { view: 'original' } : {}, { replace: true })
  }

  return (
    <>
      {version === 'original' ? <OriginalHome /> : <ImmersiveHome />}
      <VersionSwitcher value={version} onChange={changeVersion} />
    </>
  )
}
