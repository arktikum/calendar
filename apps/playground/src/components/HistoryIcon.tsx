interface HistoryIconProps {
  variant: 'undo' | 'redo'
}

export function HistoryIcon({ variant }: HistoryIconProps) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform={variant === 'redo' ? 'matrix(-1 0 0 1 16 0)' : undefined}>
        <path d="M5.5 2.5 2.5 5.5l3 3" />
        <path d="M2.5 5.5h7a4 4 0 0 1 0 8H6" />
      </g>
    </svg>
  )
}
