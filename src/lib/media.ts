/**
 * The AI video on the home page (just above the week story). Put the file in `/public/videos` and set its path in
 * `src`; until then the play button plays a short animated preview of the thumbnail instead.
 */
export const AI_VIDEO: {
  /** e.g. '/videos/gieom-ai.mp4' (MP4, H.264, for every browser). */
  src: string;
  /** Optional still shown while the video loads, e.g. '/videos/gieom-ai.jpg'. */
  poster: string;
} = {
  src: '',
  poster: '',
};
