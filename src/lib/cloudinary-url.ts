/** Client-safe helper: adds Cloudinary delivery transforms (auto format / quality / width) to an image URL. */
export function optimizedImage(url: string, width?: number) {
  if (!url.startsWith('https://res.cloudinary.com/') || !url.includes('/image/upload/')) return url;
  const t = ['f_auto', 'q_auto', width ? `w_${width}` : '', width ? 'c_limit' : ''].filter(Boolean).join(',');
  return url.replace('/image/upload/', `/image/upload/${t}/`);
}
