;(function initAbletonTimeline(globalScope) {
  'use strict';

  /**
   * Represents a clip that has been placed on the timeline.
   * @typedef {Object} TimelineClip
   * @property {string} id
   * @property {Object} sample
   * @property {string} sample.id
   * @property {string} sample.name
   * @property {number} sample.lengthBeats
   * @property {number} startBeat
   * @property {number} lengthBeats
   */

  let clipCounter = 0;

  /**
   * A headless timeline arranger inspired by Ableton Live.
   * It supports drag and drop semantics and delegates audio playback to an injected engine.
   */
  class AbletonTimeline {
    /**
     * @param {Object} options
     * @param {import('../audio/AudioEngine.js').AudioEngine} options.audioEngine
     * @param {number} [options.quantization=0.25] beat resolution used to snap clip placement
     */
    constructor({ audioEngine, quantization = 0.25 } = {}) {
      if (!audioEngine) {
        throw new Error('An audio engine is required to create a timeline');
      }
      this.audioEngine = audioEngine;
      this.quantization = quantization;
      this.clips = [];
      this.draggingSample = null;
      this.isPlaying = false;
    }

    /**
     * Begin dragging a sample from the browser/sample list.
     * @param {Object} sample
     * @param {string} sample.id
     * @param {string} sample.name
     * @param {number} [sample.lengthBeats=1]
     */
    startDrag(sample) {
      if (!sample || !sample.id) {
        throw new Error('A valid sample with an id must be provided to start a drag');
      }
      this.draggingSample = {
        lengthBeats: 1,
        ...sample,
      };
    }

    /**
     * Complete the drag/drop gesture by placing the sample on the grid.
     * @param {number} beatPosition the beat where the sample is dropped
     * @returns {TimelineClip}
     */
    dropAt(beatPosition) {
      if (!this.draggingSample) {
        throw new Error('dropAt was called without a pending drag');
      }
      const quantizedPosition = this.#quantize(beatPosition || 0);
      const clip = {
        id: `clip-${++clipCounter}`,
        sample: this.draggingSample,
        startBeat: quantizedPosition,
        lengthBeats: this.draggingSample.lengthBeats || 1,
      };
      this.clips.push(clip);
      if (typeof this.audioEngine.prepareClip === 'function') {
        this.audioEngine.prepareClip(clip);
      }
      this.draggingSample = null;
      return clip;
    }

    /**
     * Retrieve an immutable view of the arranged clips.
     * @returns {TimelineClip[]}
     */
    getClips() {
      return this.clips.map((clip) => ({ ...clip, sample: { ...clip.sample } }));
    }

    /**
     * Start playback of the timeline.
     */
    play() {
      if (this.clips.length === 0) {
        throw new Error('Cannot play an empty timeline');
      }
      if (this.isPlaying) {
        return;
      }
      const clipsForPlayback = this.getClips();
      if (typeof this.audioEngine.playTimeline === 'function') {
        this.audioEngine.playTimeline(clipsForPlayback);
      } else if (typeof this.audioEngine.play === 'function') {
        this.audioEngine.play(clipsForPlayback);
      }
      this.isPlaying = true;
    }

    /**
     * Stop playback and release resources.
     */
    stop() {
      if (!this.isPlaying) {
        return;
      }
      if (typeof this.audioEngine.stop === 'function') {
        this.audioEngine.stop();
      }
      this.isPlaying = false;
    }

    /**
     * Quantize the incoming beat position according to the configured grid.
     * @param {number} beatPosition
     * @returns {number}
     */
    #quantize(beatPosition) {
      if (!this.quantization || this.quantization <= 0) {
        return Number(beatPosition.toFixed(4));
      }
      const snapped = Math.round(beatPosition / this.quantization) * this.quantization;
      const precision = Math.max(0, `${this.quantization}`.split('.')[1]?.length || 0);
      return Number(snapped.toFixed(precision));
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      AbletonTimeline,
    };
  }

  if (globalScope && typeof globalScope === 'object') {
    globalScope.AbletonTimeline = AbletonTimeline;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
