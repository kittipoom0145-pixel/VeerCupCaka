interface VeerLogoProps {
  size?: 'sm' | 'lg';
}

export function VeerLogo({ size = 'sm' }: VeerLogoProps) {
  const dimensions = size === 'lg' ? 'w-14 h-14' : 'w-8 h-8';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={dimensions}
      aria-hidden="true"
    >
      {/* Soft warm shadow base */}
      <ellipse cx="32" cy="57" rx="18" ry="3.5" fill="#E8CEB6" />

      {/* Cocoa brown cupcake wrapper */}
      <path
        d="M17 35L21.5 52C22 53.8 23.6 55 25.5 55H38.5C40.4 55 42 53.8 42.5 52L47 35H17Z"
        fill="#6B4433"
      />
      <path d="M23 36L25 54" stroke="#42261A" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <path d="M32 36V54" stroke="#42261A" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <path d="M41 36L39 54" stroke="#42261A" strokeWidth="2" strokeLinecap="round" opacity="0.45" />

      {/* Warm cream lower frosting layer */}
      <path
        d="M13 33C13 27.5 18 24 23 24H41C46 24 51 27.5 51 33C51 36.2 48.2 38.5 45 38.5C42.8 38.5 41 37.5 39.5 36.5C38 37.8 35.2 39 32 39C28.8 39 26 37.8 24.5 36.5C23 37.5 21.2 38.5 19 38.5C15.8 38.5 13 36.2 13 33Z"
        fill="#FDF4EA"
        stroke="#EBD3BD"
        strokeWidth="1.5"
      />

      {/* Pastel strawberry pink 3D frosting swirl */}
      <path
        d="M17.5 27.5C17.5 21 23.5 16.5 32 16.5C40.5 16.5 46.5 21 46.5 27.5C46.5 30.8 43.2 32.5 39.5 32.5H24.5C20.8 32.5 17.5 30.8 17.5 27.5Z"
        fill="#F26B8A"
      />
      <path
        d="M22.5 19.5C22.5 14.5 26.8 11.5 32 11.5C37.2 11.5 41.5 14.5 41.5 19.5C41.5 22.5 38.2 24 32 24C25.8 24 22.5 22.5 22.5 19.5Z"
        fill="#FF8FA8"
      />
      {/* Highlight reflection for 3D clay cartoon look */}
      <path
        d="M25.5 16.5C26.5 14.8 28.8 13.8 31.5 13.8"
        stroke="#FFF0F3"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Fresh strawberry topper */}
      <path
        d="M32 6C35.2 6 37.5 8.5 37.5 11.2C37.5 14 34.8 16.5 32 16.5C29.2 16.5 26.5 14 26.5 11.2C26.5 8.5 28.8 6 32 6Z"
        fill="#D94668"
      />
      <path
        d="M29.5 7C30.8 5 33.2 5 34.5 7L32 8.2L29.5 7Z"
        fill="#5D8C5A"
      />
    </svg>
  );
}
