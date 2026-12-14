interface VersionSwitcherProps {
  value: 'original' | 'immersive'
  onChange: (value: 'original' | 'immersive') => void
}

export default function VersionSwitcher({ value, onChange }: VersionSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Preview version"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 rounded-full border border-white/15 bg-[#10141ee6] p-1 shadow-[0_8px_32px_rgba(0,0,0,0.28)] backdrop-blur-xl"
    >
      {(['original', 'immersive'] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`min-h-11 cursor-pointer rounded-full px-4 text-xs font-medium capitalize transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-5 ${
            value === option ? 'bg-[#edf0f7] text-[#121620]' : 'text-[#c2c9d8] hover:bg-white/10 hover:text-white'
          }`}
        >
          {option === 'original' ? 'Original' : 'Immersive'}
        </button>
      ))}
    </div>
  )
}
