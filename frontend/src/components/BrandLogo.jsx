function BrandLogo({ size = "md" }) {
  const iconSize = size === "lg" ? "w-10 h-10" : "w-9 h-9";
  const textSize = size === "lg" ? "text-2xl" : "text-xl sm:text-2xl";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={`${iconSize} shrink-0 drop-shadow-[0_4px_12px_rgba(239,68,68,0.3)] group-hover:scale-105 group-hover:-rotate-3 transition-all duration-200`}
      >
        <defs>
          <linearGradient id="bl-clap-body" x1="8" y1="22" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#27272a" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
          <linearGradient id="bl-clap-red" x1="6" y1="8" x2="58" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff4d6d" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>
        <rect x="6" y="22" width="52" height="36" rx="10" fill="url(#bl-clap-body)" stroke="#3f3f46" strokeWidth="1.5" />
        <g transform="rotate(-8 10 20)">
          <rect x="6" y="10" width="52" height="12" rx="4" fill="url(#bl-clap-red)" />
          <path d="M16 10L22 22H15L9 10H16Z" fill="#ffffff" fillOpacity="0.9" />
          <path d="M31 10L37 22H30L24 10H31Z" fill="#ffffff" fillOpacity="0.9" />
          <path d="M46 10L52 22H45L39 10H46Z" fill="#ffffff" fillOpacity="0.9" />
        </g>
        <circle cx="32" cy="40" r="11" fill="#ef4444" fillOpacity="0.2" stroke="#ef4444" strokeOpacity="0.6" strokeWidth="1.5" />
        <path d="M28.5 34.8C28.5 34 29.4 33.5 30.1 33.9L38.3 39.1C38.9 39.5 38.9 40.5 38.3 40.9L30.1 46.1C29.4 46.5 28.5 46 28.5 45.2V34.8Z" fill="#ffffff" />
      </svg>

      <span className={`font-extrabold ${textSize} tracking-wider leading-none`}>
        <span className="text-white">MOVIE</span>
        <span className="bg-gradient-to-r from-rose-400 via-red-500 to-red-600 bg-clip-text text-transparent">
          FLIX
        </span>
      </span>
    </span>
  );
}

export default BrandLogo;
