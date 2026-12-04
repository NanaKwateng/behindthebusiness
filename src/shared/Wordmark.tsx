/** The big "BEHIND THE BUSINESS" wordmark. Takes its color from `color` (steel). */
export default function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1400 100" aria-hidden="true" focusable="false">
      <text
        x="0"
        y="86"
        textLength="1400"
        lengthAdjust="spacingAndGlyphs"
        fontFamily="Geist, sans-serif"
        fontWeight="500"
        fontSize="112"
        fill="currentColor"
      >
        BEHIND THE BUSINESS
      </text>
    </svg>
  );
}
