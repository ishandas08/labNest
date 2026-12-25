import React, { useState } from 'react';
import { Microscope } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E6F6F7] to-[#DBEAFE] text-[#0E9AA7] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Microscope className="h-8 w-8 opacity-75" />
        {fallbackLabel && (
          <span className="mt-1.5 px-2 text-center text-xs font-medium text-[#0A2540]/75">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
