'use client';

import NextImage, { type StaticImageData } from 'next/image';
import { useRef, useState, type CSSProperties } from 'react';
import { useInViewport } from '@/hooks/use-in-viewport';
import { classes, cssProps, numToMs } from '@/lib/style';
import styles from './image.module.css';

type ImageProps = {
  src: StaticImageData;
  /** Describe the picture for people who can't see it. Use '' for decoration. */
  alt: string;
  sizes?: string;
  /** Play the coloured bar animation when the image appears */
  reveal?: boolean;
  delay?: number;
  raised?: boolean;
  /** Fill the whole box */
  cover?: boolean;
  /** Load at once. Use it only for images at the top of a page. */
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function Image({
  src,
  alt,
  sizes,
  reveal,
  delay = 0,
  raised,
  cover,
  eager,
  className,
  style,
}: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inViewport = useInViewport(containerRef, { once: true });
  const visible = inViewport || loaded;

  return (
    <div
      className={classes(styles.image, className)}
      data-visible={visible}
      data-reveal={reveal}
      data-raised={raised}
      style={cssProps({ delay: numToMs(delay) }, style)}
      ref={containerRef}
    >
      <div
        className={styles.elementWrapper}
        data-reveal={reveal}
        data-visible={visible}
        style={cssProps({ delay: numToMs(delay + 1000) })}
      >
        <NextImage
          className={styles.element}
          data-loaded={loaded}
          data-cover={cover}
          onLoad={() => setLoaded(true)}
          src={src}
          alt={alt}
          sizes={sizes}
          loading={eager ? 'eager' : 'lazy'}
        />
        {src.blurDataURL && (
          <div
            aria-hidden
            className={styles.placeholder}
            data-loaded={loaded}
            data-cover={cover}
            style={{
              ...cssProps({ delay: numToMs(delay) }),
              backgroundImage: `url(${src.blurDataURL})`,
              backgroundSize: 'cover',
            }}
          />
        )}
      </div>
    </div>
  );
}
