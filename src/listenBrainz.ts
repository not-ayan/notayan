export const LISTENBRAINZ_USER = 'notayan'
const userPath = `user/${encodeURIComponent(LISTENBRAINZ_USER)}`
export const LISTENBRAINZ_PROFILE_URL = `https://listenbrainz.org/${userPath}/`
export const LASTFM_PROFILE_URL = `https://www.last.fm/user/${encodeURIComponent(import.meta.env.VITE_LASTFM_USER || 'Not_ayan')}`

interface Listen {
  track_metadata: {
    track_name: string
    artist_name: string
    release_name?: string
    mbid_mapping?: {
      recording_mbid?: string
      caa_release_mbid?: string
      caa_id?: number
    }
  }
}

interface ListenResponse {
  listens: Listen[]
  playing_now?: boolean
}

export interface ListeningTrack {
  title: string
  artist: string
  album?: string
  artwork: string
  url: string
  isNowPlaying: boolean
}

async function fetchPayload<T>(path: string, signal: AbortSignal): Promise<T | undefined> {
  const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(8_000)])
  const response = await fetch(`https://api.listenbrainz.org/1/${path}`, { signal: requestSignal })
  if (!response.ok) throw new Error(`ListenBrainz request failed (${response.status})`)
  if (response.status === 204) return undefined
  const data: { payload: T } = await response.json()
  return data.payload
}

function asTrack({ track_metadata: track }: Listen, isNowPlaying = false): ListeningTrack {
  const mapping = track.mbid_mapping
  return {
    title: track.track_name,
    artist: track.artist_name,
    album: track.release_name,
    artwork: mapping?.caa_release_mbid && mapping.caa_id
      ? `https://coverartarchive.org/release/${encodeURIComponent(mapping.caa_release_mbid)}/${mapping.caa_id}-250`
      : '',
    url: mapping?.recording_mbid
      ? `https://listenbrainz.org/track/${encodeURIComponent(mapping.recording_mbid)}/`
      : LISTENBRAINZ_PROFILE_URL,
    isNowPlaying,
  }
}

async function getRecentListens(signal: AbortSignal, count: number) {
  const payload = await fetchPayload<ListenResponse>(`${userPath}/listens?count=${count}`, signal)
  return (payload?.listens ?? []).map((listen) => asTrack(listen))
}

export async function getLatestListen(signal: AbortSignal) {
  const current = await fetchPayload<ListenResponse>(`${userPath}/playing-now`, signal).catch(() => undefined)
  signal.throwIfAborted()
  if (current?.playing_now && current.listens[0]) return asTrack(current.listens[0], true)
  const [latest] = await getRecentListens(signal, 1)
  return latest ?? null
}

export async function getListeningHistory(signal: AbortSignal) {
  const statsPath = `stats/${userPath}`
  const [recentTracks, count, artists, tracks] = await Promise.all([
    getRecentListens(signal, 8),
    fetchPayload<{ count: number }>(`${userPath}/listen-count`, signal).catch(() => undefined),
    fetchPayload<{ artists: { artist_name: string; listen_count: number }[] }>(
      `${statsPath}/artists?count=1`, signal,
    ).catch(() => undefined),
    fetchPayload<{ recordings: { track_name: string; artist_name: string }[] }>(
      `${statsPath}/recordings?count=1`, signal,
    ).catch(() => undefined),
  ])
  return {
    recentTracks,
    playcount: count?.count,
    topArtist: artists?.artists[0],
    topTrack: tracks?.recordings[0],
  }
}
