import { expect, it } from 'vitest'
import { branchPhotos } from '@/lib/branchPhotos'

const m = (id: number) => ({ id, url: `/m/${id}.jpg` })

it('uses the gallery, without repeating a photo', () => {
  expect(branchPhotos({ photos: [m(1), m(2), m(1), m(3)], image: m(9) }).map((p) => p.id)).toEqual([1, 2, 3])
})

it('falls back to the single image when the gallery is empty', () => {
  expect(branchPhotos({ photos: [], image: m(9) }).map((p) => p.id)).toEqual([9])
  expect(branchPhotos({ photos: null, image: null })).toEqual([])
})

it('skips photos that are only ids (not populated)', () => {
  expect(branchPhotos({ photos: [4, m(5)], image: null }).map((p) => p.id)).toEqual([5])
})
