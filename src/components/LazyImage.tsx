import { useRef, useState, useEffect } from 'react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  /** Set true for above-the-fold images — skips lazy entirely */
  priority?: boolean;
  /**
   * native=true  → sets src immediately, uses browser's built-in loading="lazy"
   *                 Use for masonry/flow layouts where height must be known upfront
   * native=false → IntersectionObserver defers src until near viewport
   *                 Use for fixed-height containers (project banners, logos)
   */
  native?: boolean;
  /** Set true only when a matching .jxl file exists alongside the image */
  jxl?: boolean;
}

function toJxlSrc(src: string): string {
  return encodeURI(src.replace(/\.(webp|png|jpg|jpeg)$/i, '.jxl'));
}

export function LazyImage({
  src,
  alt,
  className = '',
  style,
  onClick,
  priority = false,
  native = false,
  jxl = false,
}: LazyImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);

  // Start loaded if priority is true
  const [loaded, setLoaded] = useState(priority);
  const [inView, setInView] = useState(priority || native);

  const effectiveSrc = priority || native || inView ? src : '';

  useEffect(() => {
    if (priority || native || inView) return;
    const el = imgRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [priority, native, inView]);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else if (!priority) {
      setLoaded(false);
    }
  }, [effectiveSrc, priority]);

  const jxlSrc = jxl && effectiveSrc ? toJxlSrc(effectiveSrc) : '';

  const imgElement = (
    <img
      ref={imgRef}
      src={effectiveSrc || undefined}
      alt={alt}
      className={`lazy-img${loaded ? ' lazy-img--loaded' : ''} ${className}`}
      style={style}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      onClick={onClick}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'low'}
    />
  );

  if (!jxlSrc) {
    return imgElement;
  }

  return (
    <picture>
      <source srcSet={jxlSrc} type="image/jxl" />
      {imgElement}
    </picture>
  );
}
