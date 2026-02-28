interface LogoProps {
  variant?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
}

export function Logo({ variant = 'dark', size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  }

  const colorClasses = {
    light: 'text-white',
    dark: 'text-[#111827]'
  }

  return (
    <div className="flex items-center gap-2">
      <svg
        width={size === 'sm' ? '28' : size === 'md' ? '32' : '36'}
        height={size === 'sm' ? '28' : size === 'md' ? '32' : '36'}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="32" height="32" rx="8" fill="url(#gradient)" />
        <path
          d="M12 10h8v2h-6v4h5v2h-5v6h-2V10z"
          fill="white"
        />
        <defs>
          <linearGradient id="gradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0F766E" />
            <stop offset="1" stopColor="#059669" />
          </linearGradient>
        </defs>
      </svg>
      <span className={`font-bold ${sizeClasses[size]} ${colorClasses[variant]}`}>
        FAHM AI
      </span>
    </div>
  )
}
