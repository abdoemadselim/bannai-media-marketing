/** The slides a format shows: all of them, or the reel's three highlights. */
export const sceneSlides = (listing, format) => {
  const all = (listing.slides || [listing]).map((slide) => ({ ...listing, ...slide }))
  if (format !== 'reel') return all
  const picked = all.filter((_, i) => listing.slides?.[i]?.reel)
  return picked.length ? picked : all.slice(0, 3)
}
