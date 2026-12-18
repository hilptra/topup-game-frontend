const TOKEN_STORAGE_KEY = 'token';
const PROFILE_SYNC_KEY = 'auth_profile_sync';
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  notifyListeners();
}

export function clearStoredToken(): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.removeItem(TOKEN_STORAGE_KEY);
  notifyListeners();
}

export function subscribeToken(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(listener);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === TOKEN_STORAGE_KEY || event.key === null) {
      listener();
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

export function notifyProfileSync(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(PROFILE_SYNC_KEY, String(Date.now()));
  } catch {
    // Abaikan apabila storage tidak dapat ditulis (mis. private mode terbatas)
  }
}

export function subscribeProfileSync(listener: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === PROFILE_SYNC_KEY) {
      listener();
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener('storage', handleStorage);
  };
}
