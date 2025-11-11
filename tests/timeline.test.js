'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { AbletonTimeline } = require('../src/timeline/AbletonTimeline.js');

class StubAudioEngine {
  constructor() {
    this.prepareCalls = [];
    this.playCalls = [];
    this.stopCalls = 0;
  }

  prepareClip(clip) {
    this.prepareCalls.push({ ...clip });
  }

  playTimeline(clips) {
    this.playCalls.push(clips.map((clip) => ({ ...clip })));
  }

  stop() {
    this.stopCalls += 1;
  }
}

test('user can drag/drop a sample onto a playable timeline', () => {
  const engine = new StubAudioEngine();
  const timeline = new AbletonTimeline({ audioEngine: engine, quantization: 0.25 });

  const sample = { id: 'kick-01', name: 'Kick', lengthBeats: 1 };

  timeline.startDrag(sample);
  const clip = timeline.dropAt(1.3);

  assert.equal(clip.sample.id, sample.id, 'clip contains the dragged sample');
  assert.equal(clip.startBeat, 1.25, 'clip is snapped to the nearest 16th note');

  assert.equal(engine.prepareCalls.length, 1, 'audio engine prepares the clip after drop');
  assert.deepEqual(engine.prepareCalls[0], clip, 'prepared clip matches the arranged clip');

  const arrangedClips = timeline.getClips();
  assert.equal(arrangedClips.length, 1, 'timeline stores dropped clip');
  assert.equal(arrangedClips[0].sample.name, 'Kick');

  timeline.play();
  assert.equal(engine.playCalls.length, 1, 'audio engine is asked to play the timeline');
  assert.equal(engine.playCalls[0][0].sample.id, sample.id, 'playback includes the dropped clip');
  assert.equal(timeline.isPlaying, true, 'timeline reports that it is playing');

  timeline.stop();
  assert.equal(engine.stopCalls, 1, 'stop is forwarded to the audio engine');
  assert.equal(timeline.isPlaying, false, 'timeline reports that playback has stopped');
});
