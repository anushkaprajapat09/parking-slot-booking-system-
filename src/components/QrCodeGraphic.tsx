interface QrCodeGraphicProps {
  sizeClass?: string;
}

export function QrCodeGraphic({ sizeClass = 'w-16 h-16' }: QrCodeGraphicProps) {
  return (
    <div
      className={`${sizeClass} rounded border border-light-outline-variant bg-light-surface-container-lowest p-1.5 shrink-0 flex items-center justify-center`}
    >
      <svg
        viewBox="0 0 36 36"
        className="w-full h-full text-light-on-surface"
        aria-label="Gate Pass QR Code"
        role="img"
      >
        <rect x="2" y="2" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="5" y="5" width="4" height="4" fill="currentColor" />
        <rect x="24" y="2" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="27" y="5" width="4" height="4" fill="currentColor" />
        <rect x="2" y="24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="5" y="27" width="4" height="4" fill="currentColor" />
        <rect x="15" y="4" width="3" height="3" fill="currentColor" />
        <rect x="15" y="10" width="6" height="3" fill="currentColor" />
        <rect x="4" y="15" width="4" height="4" fill="currentColor" />
        <rect x="12" y="16" width="5" height="5" fill="currentColor" />
        <rect x="20" y="16" width="4" height="4" fill="currentColor" />
        <rect x="27" y="15" width="6" height="4" fill="currentColor" />
        <rect x="16" y="24" width="4" height="4" fill="currentColor" />
        <rect x="23" y="23" width="5" height="5" fill="currentColor" />
        <rect x="30" y="29" width="4" height="4" fill="currentColor" />
        <rect x="16" y="30" width="5" height="4" fill="currentColor" />
      </svg>
    </div>
  );
}
