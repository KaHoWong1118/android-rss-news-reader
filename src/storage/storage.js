import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_SETTINGS,
  DEFAULT_SOURCES,
  LIMITS,
  STORAGE_KEYS,
} from '../constants/defaults';
import { getCanonicalUrlKey, getDomainLabel, isSafeHttpUrl } from '../utils/format.js';

const VALID_TEXT_SIZES = new Set(['small', 'normal', 'large', 'xlarge']);

// Serialize all writes and resets so rapid toggles cannot resolve out of order.
let storageQueue = Promise.resolve();

function enqueueStorageTask(task) {
  const next = storageQueue.then(task, task);
  storageQueue = next.catch(() => {});
  return next;
}

export function sanitizeSettings(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  return {
    darkMode: typeof raw.darkMode === 'boolean' ? raw.darkMode : DEFAULT_SETTINGS.darkMode,
    textSize: VALID_TEXT_SIZES.has(raw.textSize) ? raw.textSize : DEFAULT_SETTINGS.textSize,
    compactLayout:
      typeof raw.compactLayout === 'boolean'
        ? raw.compactLayout
        : DEFAULT_SETTINGS.compactLayout,
  };
}

export function sanitizeSources(raw) {
  if (!Array.isArray(raw)) {
    return DEFAULT_SOURCES.map((s) => ({ ...s }));
  }
  const seen = new Set();
  const valid = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    if (!isSafeHttpUrl(entry.url)) continue;
    const url = entry.url.trim();
    const key = getCanonicalUrlKey(url);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    valid.push({
      id: typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : `src-${valid.length}`,
      name:
        typeof entry.name === 'string' && entry.name.trim()
          ? entry.name.trim().slice(0, 60)
          : getDomainLabel(url),
      url,
      enabled: typeof entry.enabled === 'boolean' ? entry.enabled : true,
    });

    if (valid.length >= LIMITS.MAX_SOURCES) break;
  }
  return valid;
}

export async function loadAppState() {
  try {
    const [rawSources, rawSettings] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.SOURCES),
      AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
    ]);

    let sources;
    if (rawSources === null) {
      sources = DEFAULT_SOURCES.map((s) => ({ ...s }));
    } else {
      try {
        sources = sanitizeSources(JSON.parse(rawSources));
      } catch {
        sources = DEFAULT_SOURCES.map((s) => ({ ...s }));
      }
    }

    let settings;
    if (rawSettings === null) {
      settings = { ...DEFAULT_SETTINGS };
    } else {
      try {
        settings = sanitizeSettings(JSON.parse(rawSettings));
      } catch {
        settings = { ...DEFAULT_SETTINGS };
      }
    }

    return { sources, settings };
  } catch {
    return {
      sources: DEFAULT_SOURCES.map((s) => ({ ...s })),
      settings: { ...DEFAULT_SETTINGS },
    };
  }
}

export function saveSources(sources) {
  return enqueueStorageTask(async () => {
    try {
      const safe = sanitizeSources(sources);
      await AsyncStorage.setItem(STORAGE_KEYS.SOURCES, JSON.stringify(safe));
      return true;
    } catch {
      return false;
    }
  });
}

export function saveSettings(settings) {
  return enqueueStorageTask(async () => {
    try {
      const safe = sanitizeSettings(settings);
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(safe));
      return true;
    } catch {
      return false;
    }
  });
}

export function resetAllStoredData() {
  return enqueueStorageTask(async () => {
    try {
      await AsyncStorage.multiRemove([STORAGE_KEYS.SOURCES, STORAGE_KEYS.SETTINGS]);
      return true;
    } catch {
      return false;
    }
  });
}
