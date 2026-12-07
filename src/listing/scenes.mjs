/** The slides a format shows: all of them, or the reel's three highlights. */
export const sceneSlides = (listing, format) => {
  const all = (listing.slides || [listing]).map((slide) => ({ ...listing, ...slide }))
  // A slide marked `reelOnly` is shown in the reel and never in the long video.
  if (format !== 'reel') return all.filter((_, i) => !listing.slides?.[i]?.reelOnly)
  // A slide's `reelText` (e.g. a shorter `dialogue`, `headline`) replaces its own fields in the reel.
  const picked = all.filter((_, i) => listing.slides?.[i]?.reel).map((s) => ({ ...s, ...s.reelText }))
  return picked.length ? picked : all.slice(0, 3)
}
