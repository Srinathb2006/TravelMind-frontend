import { createContext, useContext, useState } from 'react';

/**
 * TripContext — shared across all pages so that predictions run on
 * Dashboard are visible on Insights, Recommendations, and History pages
 * without prop-drilling or refetching.
 */
const TripContext = createContext(null);

export function TripProvider({ children }) {
  const [tripResults, setTripResults] = useState(null);
  const [tripLocations, setTripLocations] = useState({ origin: '', destination: '' });
  const [routeDistanceKm, setRouteDistanceKm] = useState(null);

  return (
    <TripContext.Provider
      value={{
        tripResults, setTripResults,
        tripLocations, setTripLocations,
        routeDistanceKm, setRouteDistanceKm
      }}
    >
      {children}
    </TripContext.Provider>
  );
}

/** Consume trip state from any page. */
export function useTripContext() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTripContext must be used inside <TripProvider>');
  return ctx;
}
