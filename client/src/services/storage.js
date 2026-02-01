const STORAGE_KEY = 'ai-business-tracker-businesses';

export function loadBusinesses() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Failed to load businesses from storage:', error);
  }
  return [];
}

export function saveBusinesses(businesses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(businesses));
  } catch (error) {
    console.error('Failed to save businesses to storage:', error);
  }
}

export function clearBusinesses() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear businesses from storage:', error);
  }
}
