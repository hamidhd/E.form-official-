import React from 'react';

interface MinistryLogoProps {
  className?: string;
  size?: number;
}

/**
 * Official Ministry of Health "Apple of Health" (سیب سلامت) logo
 * Recreated with high-precision vector SVG for sharp 300+ DPI paper printing.
 */
export const MinistryLogo: React.FC<MinistryLogoProps> = ({ className = '', size = 48 }) => {
  // Height is proportionally ~1.38x width matching the official Health Apple vertical silhouette
  const width = size;
  const height = Math.round(size * 1.35);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 100 135"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="نشان رسمی سیب سلامت - وزارت بهداشت، درمان و آموزش پزشکی"
    >
      {/* 1. Green Leaf on top-left */}
      <path
        d="M 47 28 C 42 16 33 5 21 0 C 18 11 25 21 39 28 C 42 29 45 29 47 28 Z"
        fill="#1ca349"
      />

      {/* 2. Left Green Apple Crescent Ribbon */}
      <path
        d="M 46 29 C 25 29 6 48 5 76 C 4 100 16 120 35 130 L 35 114 C 22 106 17 90 18 76 C 19 56 30 42 46 42 Z"
        fill="#1ca349"
      />

      {/* 3. Right Blue Apple Crescent Ribbon with stem */}
      <path
        d="M 52 38 L 52 28 C 55 28 60 30 64 33 C 82 42 95 60 95 82 C 95 106 78 126 52 135 L 35 130 C 52 122 66 108 75 90 C 81 78 81 64 73 52 C 67 44 60 40 52 38 Z"
        fill="#0071bc"
      />

      {/* 4. Top Blue Circular Dot (Human Head / Apple Seed Element) */}
      <circle cx="63" cy="18" r="8" fill="#0071bc" />
    </svg>
  );
};
