// Local persistence for generation history. Images are not stored (they are
// large base64 blobs and would blow through the localStorage quota).

export const GENERATIONS_KEY = 'audienceai_generations';
export const GENERATIONS_EVENT = 'audienceai:generations-updated';
const MAX_STORED = 10;

export function loadGenerations() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(GENERATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Error loading generations:', error);
    return [];
  }
}

export function saveGenerations(generations) {
  if (typeof window === 'undefined') return;
  try {
    const forStorage = generations.slice(0, MAX_STORED).map((gen) => ({
      ...gen,
      generatedImages: [],
    }));
    localStorage.setItem(GENERATIONS_KEY, JSON.stringify(forStorage));
  } catch (error) {
    console.error('Error saving generations:', error);
  }
  // Let other mounted components (e.g. the sidebar) know the history changed.
  window.dispatchEvent(new Event(GENERATIONS_EVENT));
}

export function clearGenerations() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(GENERATIONS_KEY);
  window.dispatchEvent(new Event(GENERATIONS_EVENT));
}
