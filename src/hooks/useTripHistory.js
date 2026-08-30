import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'travelmind_trip_history';
const MAX_TRIPS = 50; // cap to avoid unbounded storage growth

// ── Serialization helpers ──────────────────────────────────────
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeToStorage(trips) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch {
    // quota exceeded — silently no-op; UI state is still correct
  }
}

// ── Hook ──────────────────────────────────────────────────────
/**
 * useTripHistory — manages trip history in localStorage.
 *
 * Returns:
 *   trips      – current array (newest first)
 *   saveTrip   – (tripData: object) => void
 *   deleteTrip – (id: string) => void
 *   clearAll   – () => void
 */
export function useTripHistory() {
  const [trips, setTrips] = useState(loadFromStorage);

  // Keep localStorage in sync on every state change
  useEffect(() => {
    writeToStorage(trips);
  }, [trips]);

  const saveTrip = useCallback((tripData) => {
    setTrips((prev) => {
      // Guard: if the most recent entry has the same key inputs + outputs, skip.
      if (prev.length > 0) {
        const last = prev[0];
        const isDuplicate =
          last.origin === (tripData.origin ?? '') &&
          last.destination === (tripData.destination ?? '') &&
          last.fuelUsed === (tripData.fuelUsed ?? 0) &&
          last.fatigue === (tripData.fatigue ?? '') &&
          last.tripRating === (tripData.tripRating ?? '') &&
          last.riskScore === (tripData.riskScore ?? 0);

        if (isDuplicate) return prev; // Identical — skip silently
      }

      const entry = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        ...tripData
      };
      return [entry, ...prev].slice(0, MAX_TRIPS);
    });
  }, []);

  const deleteTrip = useCallback((id) => {
    setTrips((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setTrips([]);
  }, []);

  return { trips, saveTrip, deleteTrip, clearAll };
}
