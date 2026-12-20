export interface ResponsiveImageOptions {
  width?: number;
  height?: number;
  quality?: number;
}

export interface ResponsiveImageSpec {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  isUnsplash: boolean;
}

export function optimizeUnsplashUrl(url: string, width: number, quality = 75): string {
  if (!url || !url.includes('images.unsplash.com')) return url || '';
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('auto', 'format');
    parsed.searchParams.set('fit', 'crop');
    parsed.searchParams.set('fm', 'webp');
    parsed.searchParams.set('w', String(width));
    parsed.searchParams.set('q', String(quality));
    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Shared responsive image builder used by both Express SSR and React components
 * so <link rel="preload">, SSR <img>, and hydrated React <img> emit identical URLs.
 */
export function buildResponsiveImage(
  url: string | undefined,
  options: ResponsiveImageOptions = {}
): ResponsiveImageSpec {
  const width = options.width ?? 1200;
  const height = options.height ?? 675;
  const quality = options.quality ?? 75;

  if (!url) {
    return { src: '', width, height, isUnsplash: false };
  }

  if (url.includes('images.unsplash.com')) {
    const src = optimizeUnsplashUrl(url, 800, quality);
    const srcSet = [480, 800, 1200]
      .map((w) => `${optimizeUnsplashUrl(url, w, quality)} ${w}w`)
      .join(', ');
    return { src, srcSet, width, height, isUnsplash: true };
  }

  // Self-hosted /images/... or R2 assets: output URL directly with explicit intrinsic dimensions
  return {
    src: url,
    srcSet: undefined,
    width,
    height,
    isUnsplash: false
  };
}
