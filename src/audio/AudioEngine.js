'use strict';

/**
 * A minimalist audio engine abstraction. In a real environment this would wrap the
 * Web Audio API, but for the purposes of testing we keep it deliberately simple.
 */
class AudioEngine {
  constructor() {
    this.preparedClips = [];
    this.playing = false;
  }

  /**
   * Prepare a clip for playback. This is a synchronous placeholder for decoding.
   * @param {import('../timeline/AbletonTimeline.js').TimelineClip} clip
   */
  prepareClip(clip) {
    this.preparedClips.push({ ...clip });
  }

  /**
   * Play the supplied clips.
   * @param {Array} clips
   */
  playTimeline(clips) {
    this.playing = true;
    this.timeline = clips.map((clip) => ({ ...clip }));
  }

  /**
   * Stop playback.
   */
  stop() {
    this.playing = false;
  }
}

module.exports = {
  AudioEngine,
};
