'use client';

import Image, { getImageProps, type ImageProps, type ImageLoaderProps } from 'next/image';
import { dataset, projectId } from '@/sanity/env';

const prefix = `https://cdn.sanity.io/images/${projectId}/${dataset}/`;
export function sanityImageLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set('w', String(Math.min(width, 2400)));
  url.searchParams.set('q', String(quality || 82));
  return url.toString();
}

function contentImageProps(props: ImageProps): ImageProps {
  const isSanity = typeof props.src === 'string' && props.src.startsWith(prefix);
  return { ...props, loader: isSanity ? sanityImageLoader : undefined };
}

// Preloading and rendering must select the same responsive URL, including local assets.
export function getContentImageProps(props: ImageProps) {
  return getImageProps(contentImageProps(props)).props;
}

export function ContentImage(props: ImageProps) {
  return <Image {...contentImageProps(props)} alt={props.alt} />;
}
