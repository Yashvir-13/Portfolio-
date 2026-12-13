/**
 * SoftLaborFilter — High-frequency charcoal/letterpress stipple SVG filter.
 * Breaks resting typography into porous ink grains and snaps cleanly to crisp type on hover/focus.
 */
export default function SoftLaborFilter() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
    >
      <defs>
        <filter id="soft-labor-dissolve" x="-8%" y="-14%" width="116%" height="128%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.52 0.56"
            numOctaves="3"
            seed="11"
            result="grain"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="grain"
            scale="7.5"
            xChannelSelector="R"
            yChannelSelector="G"
            result="eroded"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.92"
            numOctaves="1"
            seed="3"
            result="stipple"
          />
          <feColorMatrix
            in="stipple"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.6 -0.45"
            result="stippleMask"
          />
          <feComposite in="eroded" in2="stippleMask" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}
