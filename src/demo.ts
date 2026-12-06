export const names = ['User 1', 'User 2'] as const;
export type Seat = 0 | 1;

type Completion = {seat: Seat; topic: number; completed: number};
type Note = {seat: Seat; topic: number; body: string; shared: boolean};
type DemoState = {
  seat: Seat;
  items: Completion[];
  notes: Note[];
  talks: number[];
};

const storageKey = 'the-knowledge-base-showcase-v1';
const defaults: DemoState = {seat: 0, items: [], notes: [], talks: []};
let memory: DemoState = defaults;

export function readDemo(): DemoState {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) return JSON.parse(saved) as DemoState;
  } catch {
    // Keep the demo usable when the browser blocks storage.
  }
  return memory;
}

export function saveDemo(state: DemoState) {
  memory = state;
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Progress can still be used during this visit.
  }
  return state;
}

export function selectProfile(seat: Seat) {
  return saveDemo({...readDemo(), seat});
}

export function markLearned(topic: number, active: boolean) {
  const current = readDemo();
  const items = current.items.filter(item => !(item.topic === topic && item.seat === current.seat));
  if (active) items.unshift({topic, seat: current.seat, completed: Date.now()});
  const talks = active ? current.talks : current.talks.filter(id => id !== topic);
  return saveDemo({...current, items, talks});
}

export function markDiscussed(topic: number, active: boolean) {
  const current = readDemo();
  const talks = current.talks.filter(id => id !== topic);
  if (active && names.every((_, seat) => current.items.some(item => item.topic === topic && item.seat === seat))) {
    talks.push(topic);
  }
  return saveDemo({...current, talks});
}

export function readNotes(topic: number, seat: Seat) {
  return readDemo().notes.filter(note => note.topic === topic && (note.seat === seat || note.shared));
}

export function writeNote(topic: number, seat: Seat, body: string, shared: boolean) {
  const current = readDemo();
  const notes = current.notes.filter(note => !(note.topic === topic && note.seat === seat));
  if (body.trim()) notes.push({topic, seat, body: body.trim(), shared});
  return saveDemo({...current, notes});
}
