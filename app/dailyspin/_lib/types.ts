export type Release = {
  mbid: string;
  title: string;
  artist: string;
  artistMbids: string[];
  /** "Album", "Single", "EP"… when MusicBrainz knows it. */
  type: string | null;
  /** YYYY-MM-DD */
  date: string;
  /** Listens of this exact release (ListenBrainz). Mostly 0 on release day. */
  listens: number;
  /** Listens of the artist (ListenBrainz). Used to rank when releases are brand new. */
  artistListens: number;
  coverUrl: string | null;
  genres: string[];
};

export type Board = {
  /** The day the releases were actually released on (may differ from `requested` if that day was empty). */
  date: string;
  /** The day that was asked for. */
  requested: string;
  year: number;
  /** Whether the year came from the URL or was picked at random. */
  yearSource: "url" | "random";
  /** True when nothing was out on the requested day. */
  isFallback: boolean;
  /** Top 10, best first. */
  top: Release[];
};

export type Track = {
  title: string;
  /** False when MusicBrainz could not be reached and the release title stands in. */
  isExact: boolean;
};
