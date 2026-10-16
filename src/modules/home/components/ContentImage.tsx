'use client';

import Image, { type ImageProps, type ImageLoaderProps } from 'next/image';
import { dataset, projectId } from '@/sanity/env';

const prefix = `https://cdn.sanity.io/images/${projectId}/${dataset}/`;
export function sanityImageLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set('w', String(Math.min(width, 2400)));
  url.searchParams.set('q', String(quality || 82));
  return url.toString();
}

export function ContentImage(props: ImageProps) {
  const isSanity = typeof props.src === 'string' && props.src.startsWith(prefix);
  return <Image {...props} alt={props.alt} loader={isSanity ? sanityImageLoader : undefined} />;
}
