export function CloudDivider({ flip = false, className = '' }) {
  return (
    <svg
      viewBox="0 0 1440 110"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`block h-[70px] w-full sm:h-[110px] ${flip ? 'rotate-180' : ''} ${className}`}
      fill="currentColor"
    >
      <path d="M0 110 L0 60 Q 42 20 96 32 Q 148 6 212 28 Q 262 2 332 20 Q 400 2 456 30 Q 522 8 582 28 Q 652 4 716 26 Q 782 6 846 32 Q 912 10 976 34 Q 1046 12 1106 32 Q 1176 8 1242 30 Q 1312 12 1372 38 Q 1412 28 1440 46 L 1440 110 Z" />
    </svg>
  )
}
