export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="14" fill="#115e59" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="#ffffff" strokeWidth="3" />
      <polygon points="32,15 38,32 26,32" fill="#fbbf24" />
      <polygon points="32,49 38,32 26,32" fill="#ffffff" />
    </svg>
  );
}