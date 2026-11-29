export default function PrimaveraLogo({ className = "h-9 w-9" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#004526" />
      {/* 6 pétalos de flor de primavera */}
      <ellipse cx="32" cy="17" rx="6.5" ry="10.5" fill="#92D5A8" />
      <ellipse
        cx="45"
        cy="24.5"
        rx="6.5"
        ry="10.5"
        transform="rotate(60 45 24.5)"
        fill="#C1FFD3"
      />
      <ellipse
        cx="45"
        cy="39.5"
        rx="6.5"
        ry="10.5"
        transform="rotate(120 45 39.5)"
        fill="#92D5A8"
      />
      <ellipse cx="32" cy="47" rx="6.5" ry="10.5" fill="#C1FFD3" />
      <ellipse
        cx="19"
        cy="39.5"
        rx="6.5"
        ry="10.5"
        transform="rotate(60 19 39.5)"
        fill="#92D5A8"
      />
      <ellipse
        cx="19"
        cy="24.5"
        rx="6.5"
        ry="10.5"
        transform="rotate(120 19 24.5)"
        fill="#C1FFD3"
      />
      {/* Centro cálido */}
      <circle cx="32" cy="32" r="8" fill="#FF9245" />
      <circle cx="32" cy="32" r="4.2" fill="#984800" />
    </svg>
  );
}
