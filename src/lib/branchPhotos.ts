
/** Carousel photos for a branch: the gallery, else the single image. Each photo once; unpopulated ids skipped. */
export function branchPhotos<M extends { id: number }>(b: { photos?: (number | M)[] | null; image?: number | M | null }): M[] {
  const list = (b.photos?.length ? b.photos : [b.image]) as (number | M | null | undefined)[]
  const seen = new Set<number>()
  return list.filter((x): x is M => typeof x === 'object' && x !== null && !seen.has(x.id) && !!seen.add(x.id))
}

