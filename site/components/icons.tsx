/** Authored icons, one stroke family. Real brand logos arrive with the skills chapter. */

type IconProps = { className?: string; title?: string };

export function PlaneIcon({ className, title }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path
        fill="currentColor"
        d="M12 1.8c.86 0 1.5 1.05 1.5 2.3v4.75l7.9 4.55v2.05l-7.9-2.3v4.6l2.3 1.7v1.75L12 20.15 8.2 21.2v-1.75l2.3-1.7v-4.6l-7.9 2.3v-2.05l7.9-4.55V4.1c0-1.25.64-2.3 1.5-2.3Z"
      />
    </svg>
  );
}

export function ArrowDownIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden>
      <path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MailIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <rect x="2.75" y="4.25" width="14.5" height="11.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="m3.5 5.5 6.5 5 6.5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DownloadIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <path d="M10 3v9.5M6 9l4 4 4-4M4 16.25h12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
