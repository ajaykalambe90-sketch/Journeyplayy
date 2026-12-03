import { useEffect, useState } from 'react'
import { getOttPacks } from '../services/api'
import { CONTENT_PACKS } from '../utils/constants'

/*
  The OTT shelves come from the API (curl /api/ott/packs -> MongoDB videos), with
  the static taxonomy as the offline fallback so the pages still render when the
  backend or Mongo is down. One fetch is shared by every component on the page.
*/

const fallbackPacks = () =>
  CONTENT_PACKS.map((pack) => ({ ...pack, videoCount: 0, totalMinutes: 0, sampleVideos: [] }))

let cache = null
let inflight = null

function load() {
  if (!inflight) {
    inflight = getOttPacks()
      .then(({ packs, catalogAvailable }) => {
        cache = { packs: packs?.length ? packs : fallbackPacks(), catalogAvailable, loading: false }
        return cache
      })
      .catch(() => {
        cache = { packs: fallbackPacks(), catalogAvailable: false, loading: false }
        return cache
      })
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}

export function useOttCatalog() {
  const [state, setState] = useState(
    () =>
      cache || {
        packs: fallbackPacks(),
        catalogAvailable: false,
        loading: true,
      },
  )

  useEffect(() => {
    if (cache) return undefined
    let alive = true
    load().then((next) => {
      if (alive) setState(next)
    })
    return () => {
      alive = false
    }
  }, [])

  return state
}
