import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState
} from 'react';
import { createPortal } from 'react-dom';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const MapCNContext = createContext(null);

/**
 * Standard OpenStreetMap Raster Tiles — rock solid, always works.
 * This guarantees the map canvas is not blank.
 */
const DARK_RASTER_STYLE = {
  version: 8,
  sources: {
    'osm-tiles': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors'
    }
  },
  layers: [
    {
      id: 'osm-tiles-layer',
      type: 'raster',
      source: 'osm-tiles',
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

function useMap() {
  const context = useContext(MapCNContext);

  if (!context) {
    throw new Error('useMap must be used inside a Map component.');
  }

  return context;
}

const Map = forwardRef(function Map(
  {
    center = [0, 0],
    zoom = 2,
    styles,
    children,
    className = '',
    loading = false,
    onLoad,
    ...mapOptions
  },
  ref
) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useImperativeHandle(ref, () => mapRef.current, []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return undefined;
    }

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styles?.dark || styles?.light || DARK_RASTER_STYLE,
      center,
      zoom,
      attributionControl: true,
      ...mapOptions
    });

    mapRef.current = map;

    map.on('load', () => {
      setIsLoaded(true);
      onLoad?.(map);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const contextValue = useMemo(
    () => ({
      map: mapRef.current,
      isLoaded
    }),
    [isLoaded]
  );

  return (
    <MapCNContext.Provider value={contextValue}>
      <div className={`relative h-full w-full overflow-hidden ${className}`}>
        <div ref={containerRef} className="h-full w-full" />
        {(loading || !isLoaded) && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 border-b border-white/10 bg-black/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#CCCCCC] backdrop-blur">
            Loading map
          </div>
        )}
        {isLoaded && children}
      </div>
    </MapCNContext.Provider>
  );
});

function MapControls({ position = 'top-right', showCompass = false }) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) {
      return undefined;
    }

    const control = new maplibregl.NavigationControl({
      showCompass,
      showZoom: true,
      visualizePitch: false
    });

    map.addControl(control, position);

    return () => {
      try {
        map.removeControl(control);
      } catch (_) {
        // Map was already destroyed (e.g. component unmounted during navigation).
      }
    };
  }, [isLoaded, map, position, showCompass]);

  return null;
}

function MapRoute({
  id = 'travelmind-route',
  coordinates,
  color = '#00e5ff',
  width = 6,
  opacity = 1
}) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded || !coordinates || coordinates.length < 2) {
      return undefined;
    }

    const sourceId = `${id}-source`;
    const lineLayerId = `${id}-line`;

    const geojsonData = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates
      }
    };

    const addOrUpdateRoute = () => {
      if (!map.isStyleLoaded()) return;

      const sourceExists = Boolean(map.getSource(sourceId));

      if (sourceExists) {
        map.getSource(sourceId).setData(geojsonData);
      } else {
        map.addSource(sourceId, { type: 'geojson', data: geojsonData });
      }

      if (!map.getLayer(lineLayerId)) {
        map.addLayer({
          id: lineLayerId,
          type: 'line',
          source: sourceId,
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': color,
            'line-width': width,
            'line-opacity': opacity
          }
        });
      }
    };

    if (map.isStyleLoaded()) {
      addOrUpdateRoute();
    } else {
      map.once('styledata', addOrUpdateRoute);
    }

    return () => {
      try {
        if (map.getLayer(lineLayerId)) map.removeLayer(lineLayerId);
        if (map.getSource(sourceId)) map.removeSource(sourceId);
      } catch (err) {
        // Defensive log handling
      }
      map.off('styledata', addOrUpdateRoute);
    };
  }, [color, coordinates, id, isLoaded, map, opacity, width]);

  return null;
}

function MapMarker({ longitude, latitude, children }) {
  const { map, isLoaded } = useMap();
  const [container, setContainer] = useState(null);

  useEffect(() => {
    if (!map || !isLoaded) {
      return undefined;
    }

    const element = document.createElement('div');
    const marker = new maplibregl.Marker({
      element,
      anchor: 'center'
    })
      .setLngLat([longitude, latitude])
      .addTo(map);

    setContainer(element);

    return () => {
      try {
        marker.remove();
      } catch (_) {
        // Map was already destroyed during navigation — safe to ignore.
      }
      setContainer(null);
    };
  }, [isLoaded, latitude, longitude, map]);

  if (!container) {
    return null;
  }

  return createPortal(children, container);
}

function MarkerContent({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export { Map, MapControls, MapMarker, MapRoute, MarkerContent, useMap };
