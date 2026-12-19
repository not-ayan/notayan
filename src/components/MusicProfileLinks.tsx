import { LASTFM_PROFILE_URL, LISTENBRAINZ_PROFILE_URL } from '../listenBrainz';

export function MusicProfileLinks() {
  return (
    <div className="music-profile-links">
      <a href={LASTFM_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="music-link">
        Last.fm <span aria-hidden="true">↗</span>
      </a>
      <span aria-hidden="true">|</span>
      <a href={LISTENBRAINZ_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="music-link">
        ListenBrainz <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}
