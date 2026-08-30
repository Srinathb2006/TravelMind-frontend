import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, useMap } from 'react-leaflet';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ------------------------------------------------------------------
// Constants
// ------------------------------------------------------------------
const DEFAULT_CENTER = {
  longitude: 78.9629,
  latitude: 20.5937
};

const INITIAL_VIEW_STATE = {
  ...DEFAULT_CENTER,
  zoom: 4
};

const GEOCODE_URL = 'https://nominatim.openstreetmap.org/search';
const ROUTE_URL = 'https://router.project-osrm.org/route/v1/driving';

// ------------------------------------------------------------------
// Pure helpers
// ------------------------------------------------------------------
const formatDistance = (meters) => {
  if (!Number.isFinite(meters)) return '--';
  return `${(meters / 1000).toFixed(1)} km`;
};

const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds)) return '--';
  const totalMinutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  return `${hours} hr ${minutes} min`;
};

const geocodeLocation = async (location, signal) => {
  const params = new URLSearchParams({
    q: location,
    format: 'jsonv2',
    limit: '1',
    addressdetails: '0'
  });

  const response = await fetch(`${GEOCODE_URL}?${params.toString()}`, { signal });

  if (!response.ok) {
    throw new Error('Location lookup is unavailable right now.');
  }

  const locations = await response.json();
  const match = locations[0];

  if (!match) {
    throw new Error(`Could not find "${location}".`);
  }

  return {
    label: match.display_name || location,
    latitude: Number(match.lat),
    longitude: Number(match.lon)
  };
};

const fetchRoute = async (originPoint, destinationPoint, signal) => {
  const coordinates = [
    `${originPoint.longitude},${originPoint.latitude}`,
    `${destinationPoint.longitude},${destinationPoint.latitude}`
  ].join(';');

  const params = new URLSearchParams({
    overview: 'full',
    geometries: 'geojson',
    steps: 'false'
  });

  const response = await fetch(`${ROUTE_URL}/${coordinates}?${params.toString()}`, { signal });

  if (!response.ok) {
    throw new Error('Route service is unavailable right now.');
  }

  const data = await response.json();
  const route = data.routes?.[0];

  if (!route?.geometry?.coordinates?.length) {
    throw new Error('No route is available for these locations.');
  }

  return route;
};

// ------------------------------------------------------------------
// Leaflet Sub-components
// ------------------------------------------------------------------
const LeafletFitBounds = ({ coordinates }) => {
  const map = useMap();
  useEffect(() => {
    if (!coordinates?.length) return;
    // Leaflet expects [lat, lng], OSRM provides [lng, lat]
    const bounds = L.latLngBounds(coordinates.map((c) => [c[1], c[0]]));
    map.fitBounds(bounds, { padding: [60, 60], animate: true });
  }, [map, coordinates]);
  return null;
};

const createIcon = (text, isOrigin) => {
  const html = isOrigin
    ? `<div class="grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-black text-xs font-black text-white shadow-[0_0_0_6px_rgba(255,255,255,0.18),0_0_24px_rgba(255,255,255,0.32)]">${text}</div>`
    : `<div class="grid h-7 w-7 place-items-center rounded-full border-2 border-black bg-white text-xs font-black text-black shadow-[0_0_0_6px_rgba(255,255,255,0.18),0_0_24px_rgba(255,255,255,0.32)]">${text}</div>`;

  return L.divIcon({ html, className: '', iconSize: [28, 28], iconAnchor: [14, 14] });
};

const originIcon = createIcon('O', true);
const destinationIcon = createIcon('D', false);

// ------------------------------------------------------------------
// Main Component
// ------------------------------------------------------------------
function RouteMap({ origin = '', destination = '', className = '', onRouteChange }) {
  const [routeState, setRouteState] = useState({
    isLoading: false,
    errorMessage: '',
    originPoint: null,
    destinationPoint: null,
    route: null
  });

  useEffect(() => {
    const cleanOrigin = origin.trim();
    const cleanDestination = destination.trim();

    if (!cleanOrigin || !cleanDestination) {
      onRouteChange?.(null);
      setRouteState({
        isLoading: false,
        errorMessage: '',
        originPoint: null,
        destinationPoint: null,
        route: null
      });
      return undefined;
    }

    const controller = new AbortController();

    setRouteState((currentState) => ({
      ...currentState,
      isLoading: true,
      errorMessage: '',
      route: null
    }));

    const lookupTimer = window.setTimeout(async () => {
      try {
        const [originPoint, destinationPoint] = await Promise.all([
          geocodeLocation(cleanOrigin, controller.signal),
          geocodeLocation(cleanDestination, controller.signal)
        ]);

        const sameLocation =
          Math.abs(originPoint.latitude - destinationPoint.latitude) < 0.0001 &&
          Math.abs(originPoint.longitude - destinationPoint.longitude) < 0.0001;

        if (sameLocation) {
          throw new Error('Origin and destination are the same location.');
        }

        const route = await fetchRoute(originPoint, destinationPoint, controller.signal);

        setRouteState({
          isLoading: false,
          errorMessage: '',
          originPoint,
          destinationPoint,
          route
        });
        onRouteChange?.({ distanceKm: Math.round((route.distance / 1000) * 100) / 100 });
      } catch (error) {
        if (error.name === 'AbortError') return;

        onRouteChange?.(null);
        setRouteState({
          isLoading: false,
          errorMessage: error.message || 'Unable to load this route.',
          originPoint: null,
          destinationPoint: null,
          route: null
        });
      }
    }, 600);

    return () => {
      window.clearTimeout(lookupTimer);
      controller.abort();
    };
  }, [origin, destination, onRouteChange]);

  const hasRoute = Boolean(routeState.route);
  const statusText = (() => {
    if (!origin.trim() || !destination.trim()) return 'Enter an origin and destination to draw a route.';
    if (routeState.isLoading) return 'Loading route...';
    if (routeState.errorMessage) return routeState.errorMessage;
    if (hasRoute) return 'Route loaded.';
    return 'Route is ready for location input.';
  })();

  return (
    <section className={`overflow-hidden rounded-[20px] border border-white/10 bg-black shadow-[0_30px_90px_rgba(255,255,255,0.04)] ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 px-6 py-5 max-[640px]:px-5">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[#888888]">
            Navigation map
          </p>
          <h3 className="m-0 text-2xl font-black leading-none text-white">Route map</h3>
        </div>
        <div className="flex flex-wrap gap-3">
          <span className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#CCCCCC]">
            {hasRoute ? formatDistance(routeState.route.distance) : 'Distance --'}
          </span>
          <span className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#CCCCCC]">
            {hasRoute ? formatDuration(routeState.route.duration) : 'Time --'}
          </span>
        </div>
      </div>

      <div className="border-b border-white/10 px-6 py-4 text-sm font-bold text-[#CCCCCC] max-[640px]:px-5">
        <span className="text-white">Route Status: </span>
        {statusText}
      </div>

      <div className="relative h-[460px] min-h-[320px] w-full bg-[#050505] max-[760px]:h-[380px] max-[520px]:h-[320px]">
        <MapContainer
          center={[INITIAL_VIEW_STATE.latitude, INITIAL_VIEW_STATE.longitude]}
          zoom={INITIAL_VIEW_STATE.zoom}
          zoomControl={false}
          style={{ height: '100%', width: '100%', backgroundColor: '#000000' }}
        >
          {/* Esri Dark Gray Base — 100% Free, NO API Key, High Contrast */}
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
          />
          {/* Esri Dark Gray Reference — high-contrast labels layer */}
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
            attribution=""
          />

          {hasRoute && <LeafletFitBounds coordinates={routeState.route.geometry.coordinates} />}

          {hasRoute && (
            <Polyline
              positions={routeState.route.geometry.coordinates.map((c) => [c[1], c[0]])}
              color="#00e5ff"
              weight={6}
              opacity={1}
              lineCap="round"
              lineJoin="round"
            />
          )}

          {routeState.originPoint && (
            <Marker
              position={[routeState.originPoint.latitude, routeState.originPoint.longitude]}
              icon={originIcon}
            />
          )}

          {routeState.destinationPoint && (
            <Marker
              position={[routeState.destinationPoint.latitude, routeState.destinationPoint.longitude]}
              icon={destinationIcon}
            />
          )}
        </MapContainer>
        <div className="pointer-events-none absolute inset-0 z-[1000] border border-white/10 mix-blend-screen" />
      </div>
    </section>
  );
}

export default RouteMap;
