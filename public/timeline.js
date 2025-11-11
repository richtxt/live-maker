const samples = Array.from(document.querySelectorAll('.sample'));
const timelineEl = document.getElementById('timeline');
const clipsLayer = timelineEl.querySelector('.clips');
const statusEl = document.getElementById('status');
const eventsEl = document.getElementById('events');
const playButton = document.getElementById('play');
const stopButton = document.getElementById('stop');

const TOTAL_BEATS = Number(timelineEl.dataset.totalBeats || 8);

const audioEngine = {
  prepareClip(clip) {
    logEvent(`Prepared ${clip.sample.name} @ beat ${clip.startBeat}`);
  },
  playTimeline(clips) {
    logEvent(`Playing timeline with ${clips.length} clip${clips.length === 1 ? '' : 's'}`);
    timeline.isPlaying = true;
    statusEl.textContent = `Playing… (${clips.length} clip${clips.length === 1 ? '' : 's'})`;
  },
  stop() {
    logEvent('Playback stopped');
    statusEl.textContent = 'Stopped';
  },
};

const timeline = new window.AbletonTimeline({ audioEngine, quantization: 0.25 });

let dragPayload = null;

samples.forEach((sampleEl) => {
  sampleEl.addEventListener('dragstart', (event) => {
    const sample = getSampleFromElement(sampleEl);
    dragPayload = sample;
    timeline.startDrag(sample);
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('application/json', JSON.stringify(sample));
    timelineEl.classList.add('dragging');
  });

  sampleEl.addEventListener('dragend', () => {
    dragPayload = null;
    timelineEl.classList.remove('dragging');
  });
});

timelineEl.addEventListener('dragover', (event) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
});

timelineEl.addEventListener('drop', (event) => {
  event.preventDefault();
  timelineEl.classList.remove('dragging');

  if (!dragPayload) {
    const transferData = event.dataTransfer.getData('application/json');
    dragPayload = transferData ? JSON.parse(transferData) : null;
    if (dragPayload) {
      timeline.startDrag(dragPayload);
    }
  }

  if (!dragPayload) {
    return;
  }

  const dropBeat = calculateBeatFromPointer(event.clientX);
  const clip = timeline.dropAt(dropBeat);
  renderClip(clip);
  statusEl.textContent = `Last drop: ${clip.sample.name} at beat ${clip.startBeat}`;
  dragPayload = null;
});

playButton.addEventListener('click', () => {
  try {
    timeline.play();
  } catch (error) {
    statusEl.textContent = error.message;
  }
});

stopButton.addEventListener('click', () => {
  timeline.stop();
});

function getSampleFromElement(element) {
  return {
    id: element.dataset.sampleId,
    name: element.dataset.sampleName,
    lengthBeats: Number(element.dataset.sampleLength || 1),
  };
}

function calculateBeatFromPointer(clientX) {
  const rect = timelineEl.getBoundingClientRect();
  const clamped = Math.min(Math.max(clientX - rect.left, 0), rect.width);
  const progress = clamped / rect.width;
  return progress * TOTAL_BEATS;
}

function renderClip(clip) {
  const clipEl = document.createElement('div');
  clipEl.className = 'clip';
  clipEl.dataset.clipId = clip.id;
  clipEl.dataset.startBeat = clip.startBeat;
  clipEl.style.left = `${(clip.startBeat / TOTAL_BEATS) * 100}%`;
  clipEl.style.width = `${(clip.lengthBeats / TOTAL_BEATS) * 100}%`;
  clipEl.textContent = clip.sample.name;
  clipsLayer.appendChild(clipEl);
}

function logEvent(message) {
  const item = document.createElement('li');
  item.textContent = `${new Date().toLocaleTimeString()} — ${message}`;
  eventsEl.appendChild(item);
  eventsEl.scrollTop = eventsEl.scrollHeight;
  window.__timelineEvents = window.__timelineEvents || [];
  window.__timelineEvents.push(message);
}

window.__timeline = timeline;
