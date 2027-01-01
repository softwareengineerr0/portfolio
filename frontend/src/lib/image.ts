/** Let the browser pick the best image from a srcSet, and return the one it chose */
export function pickFromSrcSet(srcSet: string, sizes?: string) {
  return new Promise<string>((resolve, reject) => {
    const image = new Image();
    if (sizes) image.sizes = sizes;
    image.onload = () => resolve(image.currentSrc);
    image.onerror = () => reject(new Error(`Could not load ${srcSet}`));
    image.srcset = srcSet;
  });
}
