export function imageSrc(image) {
  if (!image) return '';
  if (typeof image === 'string') return image;
  return image.src ?? '';
}
