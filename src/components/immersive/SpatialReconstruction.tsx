/* Hallmark · waive 47c · geometry only · abstract optical construction, not a physical product depiction */

const frontPlane = 'M438 506 Q720 410 1002 506 L1024 654 Q720 722 416 654 Z'

export default function SpatialReconstruction() {
  return (
    <div data-intro-far className="intro-far intro-spatial-field">
      <div className="reconstruction-field">
        <svg viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" role="presentation">
          <defs>
            <linearGradient id="v004-plane-rear" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="oklch(72% 0.025 230)" stopOpacity=".025" />
              <stop offset=".55" stopColor="oklch(72% 0.025 230)" stopOpacity=".14" />
              <stop offset="1" stopColor="oklch(40% 0.025 230)" stopOpacity=".018" />
            </linearGradient>
            <linearGradient id="v004-plane-mid" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="oklch(82% 0.02 220)" stopOpacity=".04" />
              <stop offset=".48" stopColor="oklch(82% 0.02 220)" stopOpacity=".17" />
              <stop offset="1" stopColor="oklch(46% 0.025 230)" stopOpacity=".028" />
            </linearGradient>
            <linearGradient id="v004-plane-front" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="oklch(88% 0.015 220)" stopOpacity=".055" />
              <stop offset=".5" stopColor="oklch(80% 0.025 220)" stopOpacity=".2" />
              <stop offset="1" stopColor="oklch(50% 0.025 230)" stopOpacity=".04" />
            </linearGradient>
            <linearGradient id="v004-edge" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="oklch(80% 0.02 225)" stopOpacity=".1" />
              <stop offset=".58" stopColor="oklch(90% 0.015 220)" stopOpacity=".9" />
              <stop offset="1" stopColor="oklch(72% 0.025 230)" stopOpacity=".12" />
            </linearGradient>
            <linearGradient id="v004-scan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="oklch(84% 0.025 220)" stopOpacity="0" />
              <stop offset=".5" stopColor="oklch(84% 0.025 220)" stopOpacity=".32" />
              <stop offset="1" stopColor="oklch(84% 0.025 220)" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="v004-depth-well" cx="50%" cy="46%" r="62%">
              <stop offset="0" stopColor="oklch(62% 0.03 230)" stopOpacity=".07" />
              <stop offset=".6" stopColor="oklch(34% 0.025 230)" stopOpacity=".025" />
              <stop offset="1" stopColor="oklch(16% 0.015 240)" stopOpacity="0" />
            </radialGradient>
            <clipPath id="v004-front-clip"><path d={frontPlane} /></clipPath>
          </defs>

          <ellipse className="reconstruction-well" cx="720" cy="648" rx="660" ry="330" />

          <g className="reconstruction-grid">
            <path d="M720 410 40 922" />
            <path d="M720 410 332 956" />
            <path d="M720 410 1108 956" />
            <path d="M720 410 1400 922" />
            <path d="M124 830 Q720 664 1316 830" />
            <path d="M254 710 Q720 606 1186 710" />
          </g>

          <g className="reconstruction-assembly" transform="rotate(-9 720 630)">
            <g className="depth-rails">
              <path d="M220 590 330 548 438 506" />
              <path d="M1220 590 1110 548 1002 506" />
              <path d="M180 820 300 738 416 654" />
              <path d="M1260 820 1140 738 1024 654" />
            </g>

            <g data-depth-layer data-depth-rear className="depth-layer depth-layer-rear">
              <path className="depth-plane" d="M220 590 Q720 430 1220 590 L1260 820 Q720 940 180 820 Z" />
              <path className="depth-edge" d="M180 820 Q720 940 1260 820" />
              <path className="depth-inner-edge" d="M274 754 Q720 852 1166 754" />
            </g>

            <g data-depth-layer data-depth-mid className="depth-layer depth-layer-mid">
              <path className="depth-plane" d="M330 548 Q720 420 1110 548 L1140 738 Q720 832 300 738 Z" />
              <path className="depth-edge" d="M300 738 Q720 832 1140 738" />
              <path className="depth-inner-edge" d="M370 684 Q720 758 1070 684" />
            </g>

            <g data-depth-layer data-depth-front className="depth-layer depth-layer-front">
              <path className="depth-plane" d={frontPlane} />
              <g clipPath="url('#v004-front-clip')" className="depth-map">
                <path d="M398 560 Q566 484 738 542 T1050 534" />
                <path d="M400 590 Q584 520 748 574 T1052 568" />
                <path d="M404 622 Q590 556 760 606 T1050 604" />
                <path d="M424 652 Q604 594 770 636 T1034 636" />
                <path className="depth-scan" d="M650 420 766 420 830 716 714 716 Z" />
              </g>
              <path className="depth-edge" d="M416 654 Q720 722 1024 654" />
              <path className="depth-top-edge" d="M438 506 Q720 410 1002 506" />
            </g>

            <g className="registration-marks">
              <path d="M424 518v-18h18 M988 518v-18h-18 M1008 642v18h-18" />
              <path d="M210 602v-18h18 M1210 602v-18h-18" />
              <circle cx="438" cy="506" r="2.5" />
              <circle cx="1002" cy="506" r="2.5" />
              <circle cx="1024" cy="654" r="2.5" />
            </g>
          </g>

          <g className="depth-scale depth-scale-left">
            <path d="M122 574v168 M114 586h16 M118 614h12 M114 642h16 M118 670h12 M114 698h16 M118 726h12" />
          </g>
          <g className="depth-scale depth-scale-right">
            <path d="M1310 496v188 M1302 508h16 M1306 540h12 M1302 572h16 M1306 604h12 M1302 636h16 M1306 668h12" />
            <path className="depth-scale-signal" d="M1302 572h16" />
          </g>
        </svg>
      </div>
    </div>
  )
}
