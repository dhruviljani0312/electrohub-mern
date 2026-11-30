import { useEffect, useState } from 'react';

const fallbackImage = '/product-placeholder.svg';

export default function ProductImage({ src, alt, ...props }) {
  const imageSrc = typeof src === 'string' && src.trim() ? src.trim() : fallbackImage;
  const [resolvedSrc, setResolvedSrc] = useState(imageSrc);

  useEffect(() => {
    setResolvedSrc(imageSrc);
  }, [imageSrc]);

  return (
    <img
      {...props}
      src={resolvedSrc}
      alt={alt}
      decoding="async"
      onError={() => {
        if (resolvedSrc !== fallbackImage) setResolvedSrc(fallbackImage);
      }}
    />
  );
}
