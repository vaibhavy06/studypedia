import React, { useState } from 'react';

interface AestheticImageProps {
  src: string;
  alt: string;
  fallbackGradient?: string;
  className?: string;
}

export const AestheticImage: React.FC<AestheticImageProps> = ({
  src,
  alt,
  fallbackGradient = 'linear-gradient(135deg, #FCE7EC 0%, #F7F1E8 55%, #DCEBDD 100%)',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={className}
        style={{ background: fallbackGradient }}
        role="img"
        aria-label={alt}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
