import { useState, useEffect } from 'react';
import { resolveImageUrl, FALLBACK_PRODUCT_IMAGE } from '../utils/constants';

export default function ImageWithFallback({
  src,
  alt,
  fallback = FALLBACK_PRODUCT_IMAGE,
  className = '',
  ...props
}) {
  const [imgSrc, setImgSrc] = useState(resolveImageUrl(src, fallback));

  useEffect(() => {
    setImgSrc(resolveImageUrl(src, fallback));
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
      {...props}
    />
  );
}
