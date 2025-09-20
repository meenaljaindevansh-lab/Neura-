import React from 'react';

interface LogoProps {
  iconOnly?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ iconOnly = false }) => (
    <svg 
        width={iconOnly ? "28" : "90"} 
        height="28" 
        viewBox={iconOnly ? "0 0 32 32" : "0 0 104 32"}
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Neura Logo"
    >
        <defs>
            <linearGradient id="logo-gradient" x1="0" y1="0" x2="100%" y2="0">
                <stop offset="0%" stopColor="#4A90E2" />
                <stop offset="100%" stopColor="#9013FE" />
            </linearGradient>
        </defs>
        
        <path d="M2.66667 16L0 17.7778V12.4444L16 4.44444L32 12.4444V23.1111L29.3333 21.3333V13.8889L16 7.55556L2.66667 13.8889V16Z" fill="#4A90E2"/>
        <path d="M5.33333 19.5556V17.7778L16 12L26.6667 17.7778V24.8889L16 30.2222L5.33333 24.8889V19.5556ZM8 19.5556V23.5556L16 27.5556L24 23.5556V19.5556L16 15.1111L8 19.5556Z" fill="#4A90E2"/>
        
        {!iconOnly && (
             <text 
                x="38" 
                y="24" 
                fontFamily="Arial, Helvetica, sans-serif"
                fontSize="24"
                fontWeight="bold"
                fill="url(#logo-gradient)"
             >
                Neura
             </text>
        )}
    </svg>
);