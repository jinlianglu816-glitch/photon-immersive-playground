interface HeaderProps { onSignIn: () => void }

export default function Header({ onSignIn }: HeaderProps) {
  return (
    <header className="cinema-header">
      <a className="cinema-brand" href="./?view=original" aria-label="Photon home">
        <img src="./assets/photon-logo.svg" alt="" width="39" height="24" />
        <span>PHOTON</span>
      </a>
      <nav aria-label="Main navigation">
        <button type="button" className="cinema-sign-in" onClick={onSignIn}>Sign in</button>
      </nav>
    </header>
  )
}
