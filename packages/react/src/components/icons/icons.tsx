import type { ReactNode } from 'react'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function CloseIcon() {
  return (
    <Icon>
      <path d="M4 4l8 8M12 4l-8 8" />
    </Icon>
  )
}

export function PlusIcon() {
  return (
    <Icon>
      <path d="M8 3.5v9M3.5 8h9" />
    </Icon>
  )
}

export function EditIcon() {
  return (
    <Icon>
      <path d="M10.7 2.8l2.5 2.5-7.7 7.7-3.2.7.7-3.2z" />
    </Icon>
  )
}

export function RemoveIcon() {
  return (
    <Icon>
      <path d="M2.8 4.2h10.4M6.2 4.2V2.7h3.6v1.5M4.1 4.2l.6 9.1h6.6l.6-9.1M6.7 6.8v3.9M9.3 6.8v3.9" />
    </Icon>
  )
}

export function ClockIcon() {
  return (
    <Icon>
      <circle
        cx="8"
        cy="8"
        r="5.6"
      />
      <path d="M8 4.8V8l2.2 1.4" />
    </Icon>
  )
}

export function RepeatIcon() {
  return (
    <Icon>
      <path d="M3 7.2V6.4a2 2 0 0 1 2-2h7.6M10.6 2.2l2.2 2.2-2.2 2.2M13 8.8v.8a2 2 0 0 1-2 2H3.4M5.4 13.8l-2.2-2.2 2.2-2.2" />
    </Icon>
  )
}

export function LocationIcon() {
  return (
    <Icon>
      <path d="M8 14c3-3.1 4.6-5.5 4.6-7.4a4.6 4.6 0 0 0-9.2 0C3.4 8.5 5 10.9 8 14z" />
      <circle
        cx="8"
        cy="6.6"
        r="1.6"
      />
    </Icon>
  )
}

export function DescriptionIcon() {
  return (
    <Icon>
      <path d="M3 4.2h10M3 8h10M3 11.8h6" />
    </Icon>
  )
}
