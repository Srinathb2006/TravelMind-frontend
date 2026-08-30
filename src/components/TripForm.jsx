import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchDestinationWeather, predictTrip } from '../services';
import vehicleData from '../data/vehicleMaster.json';

// ─────────────────────────────────────────────────────────────
// Vehicle master — index by name for O(1) look-up
// ─────────────────────────────────────────────────────────────
const VEHICLE_LIST = vehicleData;
const VEHICLE_MAP = Object.fromEntries(VEHICLE_LIST.map((v) => [v.VehicleName, v]));

// ─────────────────────────────────────────────────────────────
// Form initial state
// ─────────────────────────────────────────────────────────────
const initialTripDetails = {
  vehicleName: '',
  vehicleType: '',
  mileage: '',
  engineCc: '',
  fuelType: '',
  fuelPrice: '105',
  driverAge: '',
  experienceYears: '',
  weather: '',
  roadType: '',
  temperature: '',
  departureHour: '',
  passengers: '',
  luggageKg: '',
  weekend: '',
  drivingStyle: '',
  vehicleAge: ''
};

const fieldLabels = {
  origin: 'Origin',
  destination: 'Destination',
  vehicleName: 'Vehicle Name',
  vehicleType: 'Vehicle Type',
  mileage: 'Mileage (km/L)',
  engineCc: 'Engine CC',
  fuelType: 'Fuel Type',
  fuelPrice: 'Fuel Price / Litre',
  driverAge: 'Driver Age',
  experienceYears: 'Experience Years',
  weather: 'Weather',
  roadType: 'Road Type',
  temperature: 'Temperature',
  departureHour: 'Departure Hour',
  passengers: 'Passengers',
  luggageKg: 'Luggage Kg',
  weekend: 'Weekend',
  drivingStyle: 'Driving Style',
  vehicleAge: 'Vehicle Age'
};

// Validated field set (excludes auto-filled weather/temperature)
const tripFieldLabels = Object.fromEntries(
  Object.entries(fieldLabels).filter(
    ([fieldName]) => !['origin', 'destination', 'weather', 'temperature', 'fuelPrice'].includes(fieldName)
  )
);

const numericRules = {
  engineCc: { min: 0 },
  mileage: { min: 0 },
  fuelPrice: { min: 0 },
  driverAge: { min: 18 },
  experienceYears: { min: 0 },
  temperature: {},
  passengers: { min: 1 },
  luggageKg: { min: 0 },
  vehicleAge: { min: 0 }
};

// Generic fields
const fieldDefinitions = [
  {
    name: 'vehicleType', type: 'select', placeholder: 'Select type',
    options: [['Car', 'Car'], ['SUV', 'SUV'], ['MPV', 'MPV'], ['Van', 'Van'], ['Bike', 'Bike']]
  },
  { name: 'engineCc', type: 'number', min: '0', step: '0.01', placeholder: '1197.0' },
  {
    name: 'fuelType', type: 'select', placeholder: 'Select fuel',
    options: [['Petrol', 'Petrol'], ['Diesel', 'Diesel'], ['CNG', 'CNG'], ['Electric', 'Electric']]
  },
  { name: 'mileage', type: 'number', min: '0', step: '0.1', placeholder: '18.5' },
  { name: 'fuelPrice', type: 'number', min: '0', step: '0.01', placeholder: '105' },
  { name: 'driverAge', type: 'number', min: '18', placeholder: '32' },
  { name: 'experienceYears', type: 'number', min: '0', step: '0.5', placeholder: '8' },
  {
    name: 'roadType', type: 'select', placeholder: 'Select road',
    // Exact values from TravelMindAI_training_v2.csv
    options: [['City', 'City'], ['Highway', 'Highway'], ['Ghat', 'Ghat (Hill Road)'], ['Village', 'Village']]
  },
  {
    name: 'departureHour', type: 'select', placeholder: 'Select hour',
    options: Array.from({ length: 24 }, (_, h) => [String(h), `${String(h).padStart(2, '0')}:00`])
  },
  { name: 'passengers', type: 'number', min: '1', placeholder: '4' },
  { name: 'luggageKg', type: 'number', min: '0', step: '0.1', placeholder: '36' },
  {
    name: 'weekend', type: 'select', placeholder: 'Select option',
    // Exact values from training data: "Yes" / "No"
    options: [['Yes', 'Yes'], ['No', 'No']]
  },
  {
    name: 'drivingStyle', type: 'select', placeholder: 'Select style',
    // Exact values from training data: "Calm" | "Normal" | "Aggressive"
    options: [['Calm', 'Calm'], ['Normal', 'Normal'], ['Aggressive', 'Aggressive']]
  },
  { name: 'vehicleAge', type: 'number', min: '0', step: '0.5', placeholder: '3' }
];

const fieldBaseClass =
  'peer min-h-[64px] w-full rounded-[20px] border px-5 pb-3 pt-6 text-base font-semibold text-white outline-none transition duration-300 placeholder:text-transparent focus:border-white focus:bg-black focus:shadow-[0_0_0_4px_rgba(255,255,255,0.08),0_18px_60px_rgba(255,255,255,0.055)]';

const toNumber = (value) => Number(value);

/**
 * Maps a raw weather API condition to one of the 4 exact categorical values
 * in TravelMindAI_training_v2.csv:  "Sunny" | "Rain" | "Cloudy" | "Storm"
 *
 * "Fog" does NOT exist in the training data; foggy/misty conditions are
 * mapped to "Cloudy" (the closest supported category).
 */
const normalizeWeatherCondition = (condition = '') => {
  const n = condition.toLowerCase();
  if (n.includes('thunder') || n.includes('storm') || n.includes('squall') || n.includes('tornado')) return 'Storm';
  if (n.includes('rain') || n.includes('drizzle') || n.includes('shower')) return 'Rain';
  if (n.includes('cloud') || n.includes('overcast') || n.includes('fog') ||
    n.includes('mist') || n.includes('haze') || n.includes('smoke')) return 'Cloudy';
  return 'Sunny'; // clear / fair / sunny / partly sunny / any other
};

const buildTripPayload = (details, distanceKm) => ({
  VehicleName: details.vehicleName.trim(),
  VehicleType: details.vehicleType,
  Mileage: parseFloat(details.mileage),
  EngineCC: parseFloat(details.engineCc),
  FuelType: details.fuelType,
  DistanceKm: parseFloat(distanceKm),
  DriverAge: parseInt(details.driverAge, 10),
  ExperienceYears: parseInt(details.experienceYears, 10),
  Weather: details.weather,
  RoadType: details.roadType,
  Temperature: parseFloat(details.temperature),
  DepartureHour: parseInt(details.departureHour, 10),
  Passengers: parseInt(details.passengers, 10),
  LuggageKg: parseFloat(details.luggageKg),
  Weekend: details.weekend,
  DrivingStyle: details.drivingStyle,
  VehicleAge: parseInt(details.vehicleAge, 10)
});

const addFrontendFuelCalculations = (results, details) => {
  const fuelPrice = toNumber(details.fuelPrice);
  const fuelUsed = toNumber(results?.FuelUsed);
  const calc = { FuelPricePerLitre: fuelPrice };
  if (Number.isFinite(fuelUsed) && Number.isFinite(fuelPrice)) {
    calc.EstimatedFuelCost = Number((fuelUsed * fuelPrice).toFixed(2));
  }
  return { ...results, ...calc };
};

const validateTripDetails = (details) => {
  const nextErrors = {};
  Object.entries(tripFieldLabels).forEach(([fieldName, label]) => {
    const value = details[fieldName];
    if (String(value).trim() === '') {
      nextErrors[fieldName] = `${label} is required.`;
      return;
    }
    if (numericRules[fieldName]) {
      const num = Number(value);
      if (!Number.isFinite(num)) { nextErrors[fieldName] = `${label} must be a valid number.`; return; }
      if (numericRules[fieldName].min !== undefined && num < numericRules[fieldName].min) {
        nextErrors[fieldName] = `${label} must be at least ${numericRules[fieldName].min}.`;
      }
    }
  });
  return nextErrors;
};

// ─────────────────────────────────────────────────────────────
// VehicleCombobox
// ─────────────────────────────────────────────────────────────
function VehicleCombobox({ value, onChange, onSelect, error }) {
  const [query, setQuery] = useState(value || '');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const listRef = useRef(null);

  const filtered =
    query.trim().length === 0
      ? VEHICLE_LIST.slice(0, 40)
      : VEHICLE_LIST.filter((v) =>
        v.VehicleName.toLowerCase().includes(query.trim().toLowerCase())
      ).slice(0, 60);

  useEffect(() => { setQuery(value || ''); }, [value]);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (activeIndex >= 0 && listRef.current) {
      listRef.current.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  const handleSelect = (vehicle) => {
    setQuery(vehicle.VehicleName);
    setOpen(false);
    setActiveIndex(-1);
    onChange(vehicle.VehicleName);
    onSelect(vehicle);
  };

  const handleInputChange = (e) => {
    const q = e.target.value;
    setQuery(q);
    setOpen(true);
    setActiveIndex(-1);
    if (!q.trim()) { onChange(''); onSelect(null); }
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) { setOpen(true); return; }
    if (e.key === 'ArrowDown') setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    else if (e.key === 'ArrowUp') setActiveIndex((i) => Math.max(i - 1, 0));
    else if (e.key === 'Enter' && activeIndex >= 0) { e.preventDefault(); handleSelect(filtered[activeIndex]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  const inputCls = error
    ? `${fieldBaseClass} border-white/60 bg-black`
    : `${fieldBaseClass} border-white/15 bg-black`;

  const isConfirmed = Boolean(value && VEHICLE_MAP[value]);

  return (
    <div ref={wrapperRef} className="relative">
      <div className="group relative">
        <span
          className={
            query.trim() !== ''
              ? 'pointer-events-none absolute left-5 z-[1] bg-black px-1 text-xs font-bold tracking-[0.12em] text-[#888888] transition-all duration-300 top-2'
              : 'pointer-events-none absolute left-5 z-[1] bg-black px-1 text-sm font-bold text-[#888888] transition-all duration-300 top-1/2 -translate-y-1/2 group-focus-within:top-2 group-focus-within:translate-y-0 group-focus-within:text-xs group-focus-within:tracking-[0.12em]'
          }
        >
          {fieldLabels.vehicleName}
        </span>
        <input
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-invalid={error ? 'true' : 'false'}
          autoComplete="off"
          className={inputCls}
          value={query}
          placeholder=" "
          onChange={handleInputChange}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />
        {isConfirmed && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-black text-white/60" aria-hidden="true">✓</span>
        )}
      </div>

      <AnimatePresence>
        {open && filtered.length > 0 && (
          <motion.ul
            ref={listRef}
            role="listbox"
            aria-label="Vehicle options"
            className="absolute left-0 top-full z-50 mt-1.5 max-h-60 w-full overflow-y-auto rounded-[16px] border border-white/15 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.9)]"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            {filtered.map((vehicle, idx) => (
              <li
                key={vehicle.VehicleName}
                role="option"
                aria-selected={vehicle.VehicleName === value}
                className={`cursor-pointer px-4 py-3 text-sm font-semibold transition-colors ${idx === activeIndex
                  ? 'bg-white text-black'
                  : vehicle.VehicleName === value
                    ? 'bg-white/[0.07] text-white'
                    : 'text-[#CCCCCC] hover:bg-white/[0.06] hover:text-white'
                  }`}
                onMouseDown={(e) => { e.preventDefault(); handleSelect(vehicle); }}
                onMouseEnter={() => setActiveIndex(idx)}
              >
                <span className="block leading-tight">{vehicle.VehicleName}</span>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-white/35">
                  {vehicle.VehicleType} · {vehicle.EngineCC} cc · {vehicle.FuelType}
                </span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      {!open && query.trim() && !isConfirmed && (
        <p className="mx-0 mb-0 mt-[-2px] text-xs font-bold leading-snug text-[#CCCCCC]">
          Select a vehicle from the list to auto-fill type, engine &amp; fuel.
        </p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// TripForm
// ─────────────────────────────────────────────────────────────
function TripForm({ onLocationsChange, onResults, routeDistanceKm }) {
  const [tripDetails, setTripDetails] = useState(initialTripDetails);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [weatherLookup, setWeatherLookup] = useState({ isLoading: false, errorMessage: '', data: null, destination: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ isLoading: false, successMessage: '', errorMessage: '' });

  useEffect(() => {
    onLocationsChange?.({ origin: origin.trim(), destination: destination.trim() });
  }, [destination, onLocationsChange, origin]);

  useEffect(() => {
    const cleanDest = destination.trim();
    if (!cleanDest) {
      setWeatherLookup({ isLoading: false, errorMessage: '', data: null, destination: '' });
      return undefined;
    }
    let alive = true;
    setWeatherLookup({ isLoading: true, errorMessage: '', data: null, destination: cleanDest });
    setTripDetails((d) => ({ ...d, weather: '', temperature: '' }));
    const timer = window.setTimeout(async () => {
      try {
        const wd = await fetchDestinationWeather(cleanDest);
        if (!alive) return;
        setTripDetails((d) => ({
          ...d,
          weather: normalizeWeatherCondition(wd.weather || wd.condition || ''),
          temperature: wd.temperature == null ? '' : String(wd.temperature)
        }));
        setErrors((e) => { const n = { ...e }; delete n.destination; delete n.weather; delete n.temperature; return n; });
        setWeatherLookup({ isLoading: false, errorMessage: '', data: wd, destination: cleanDest });
      } catch (err) {
        if (!alive) return;
        setWeatherLookup({ isLoading: false, errorMessage: err.message || 'Unable to fetch weather.', data: null, destination: cleanDest });
      }
    }, 600);
    return () => { alive = false; window.clearTimeout(timer); };
  }, [destination]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTripDetails((d) => ({ ...d, [name]: value }));
    setErrors((er) => { if (!er[name]) return er; const n = { ...er }; delete n[name]; return n; });
    setStatus((s) => ({ ...s, successMessage: '', errorMessage: '' }));
  };

  const handleVehicleSelect = (vehicle) => {
    if (!vehicle) {
      setTripDetails((d) => ({ ...d, vehicleName: '', vehicleType: '', engineCc: '', fuelType: '' }));
      return;
    }
    setTripDetails((d) => ({
      ...d,
      vehicleName: vehicle.VehicleName,
      vehicleType: vehicle.VehicleType,
      engineCc: String(vehicle.EngineCC),
      fuelType: vehicle.FuelType
    }));
    setErrors((e) => {
      const n = { ...e };
      delete n.vehicleName; delete n.vehicleType; delete n.engineCc; delete n.fuelType;
      return n;
    });
    setStatus((s) => ({ ...s, successMessage: '', errorMessage: '' }));
  };

  const handleDestinationChange = (e) => {
    setDestination(e.target.value);
    setWeatherLookup((l) => ({ ...l, errorMessage: '', data: null }));
    setErrors((er) => { if (!er.destination) return er; const n = { ...er }; delete n.destination; return n; });
    setStatus((s) => ({ ...s, successMessage: '', errorMessage: '' }));
  };

  const handleOriginChange = (e) => {
    setOrigin(e.target.value);
    setStatus((s) => ({ ...s, successMessage: '', errorMessage: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanDest = destination.trim();
    const hasValidWeather =
      cleanDest !== '' && !weatherLookup.isLoading && !weatherLookup.errorMessage &&
      weatherLookup.data && weatherLookup.destination === cleanDest;

    const validationErrors = validateTripDetails(tripDetails);

    if (!tripDetails.vehicleName || !VEHICLE_MAP[tripDetails.vehicleName]) {
      validationErrors.vehicleName = 'Select a vehicle from the dropdown list.';
    }
    if (!cleanDest) {
      validationErrors.destination = 'Destination is required to load live weather.';
    } else if (!hasValidWeather) {
      validationErrors.destination = weatherLookup.isLoading
        ? 'Please wait for weather to finish loading.'
        : weatherLookup.errorMessage || 'Enter a valid destination to load weather.';
    }
    if (!routeDistanceKm) {
      validationErrors.routeDistance = 'Route distance is required. Wait for the map route to load.';
    }

    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setStatus({ isLoading: false, successMessage: '', errorMessage: 'Please fix the highlighted fields before predicting.' });
      return;
    }

    setStatus({ isLoading: true, successMessage: '', errorMessage: '' });
    try {
      const results = await predictTrip(buildTripPayload(tripDetails, routeDistanceKm));
      onResults?.(
        addFrontendFuelCalculations(
          { ...tripDetails, ...results, Destination: cleanDest, DestinationWeather: weatherLookup.data },
          tripDetails
        )
      );
      setStatus({ isLoading: false, successMessage: 'Trip insights generated successfully.', errorMessage: '' });
    } catch (err) {
      setStatus({ isLoading: false, successMessage: '', errorMessage: err.message || 'Unable to predict trip insights.' });
    }
  };

  const getValidationProps = (fieldName) => ({
    'aria-invalid': errors[fieldName] ? 'true' : 'false',
    'aria-describedby': errors[fieldName] ? `${fieldName}-error` : undefined
  });

  const renderError = (fieldName) =>
    errors[fieldName] ? (
      <p className="mx-0 mb-0 mt-[-2px] text-xs font-bold leading-snug text-[#CCCCCC]" id={`${fieldName}-error`}>
        {errors[fieldName]}
      </p>
    ) : null;

  const getFieldClassName = (fieldName) =>
    errors[fieldName] ? `${fieldBaseClass} border-white/60 bg-black` : `${fieldBaseClass} border-white/15 bg-black`;

  const getFloatingLabelClassName = (field) => {
    const shouldFloat = field.type === 'select' || String(tripDetails[field.name]).trim() !== '';
    const base = 'pointer-events-none absolute left-5 z-[1] bg-black px-1 text-sm font-bold text-[#888888] transition-all duration-300';
    return shouldFloat
      ? `${base} top-2 text-xs tracking-[0.12em]`
      : `${base} top-1/2 -translate-y-1/2 group-focus-within:top-2 group-focus-within:translate-y-0 group-focus-within:text-xs group-focus-within:tracking-[0.12em]`;
  };

  const cleanDestination = destination.trim();
  const hasLoadedWeather =
    cleanDestination !== '' && !weatherLookup.isLoading && !weatherLookup.errorMessage &&
    weatherLookup.data && weatherLookup.destination === cleanDestination;
  const hasRouteDistance = routeDistanceKm != null && routeDistanceKm > 0;
  const isPredictionDisabled = status.isLoading || !hasLoadedWeather || !hasRouteDistance;
  const vehicleConfirmed = Boolean(tripDetails.vehicleName && VEHICLE_MAP[tripDetails.vehicleName]);

  return (
    <motion.section
      className="rounded-[20px] border border-white/10 bg-black p-8 shadow-[0_30px_90px_rgba(255,255,255,0.04)] backdrop-blur-xl max-[760px]:p-6 max-[520px]:p-5"
      id="trip-form"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mb-10">
        <span className="mb-4 block text-sm font-bold uppercase tracking-[0.22em] text-[#888888]">
          Prediction form
        </span>
        <h2 className="m-0 max-w-3xl text-[clamp(2rem,5vw,4rem)] font-black leading-none tracking-[-0.045em] text-white">
          Configure the trip.
        </h2>
      </div>

      <form
        className="grid grid-cols-4 gap-5 max-[1040px]:grid-cols-3 max-[760px]:grid-cols-2 max-[520px]:grid-cols-1"
        onSubmit={handleSubmit}
      >
        {/* ── Origin ─────────────────────────────────────────── */}
        <label className="grid min-w-0 gap-2.5">
          <div className="group relative">
            <span className={
              origin.trim() !== ''
                ? 'pointer-events-none absolute left-5 z-[1] bg-black px-1 text-xs font-bold tracking-[0.12em] text-[#888888] transition-all duration-300 top-2'
                : 'pointer-events-none absolute left-5 z-[1] bg-black px-1 text-sm font-bold text-[#888888] transition-all duration-300 top-[19px] group-focus-within:top-2 group-focus-within:text-xs group-focus-within:tracking-[0.12em]'
            }>
              {fieldLabels.origin}
            </span>
            <input className={getFieldClassName('origin')} type="text" name="origin" value={origin} onChange={handleOriginChange} placeholder=" " />
          </div>
        </label>

        {/* ── Destination ─────────────────────────────────────── */}
        <label className="grid min-w-0 gap-2.5">
          <div className="group relative">
            <span className={
              destination.trim() !== ''
                ? 'pointer-events-none absolute left-5 z-[1] bg-black px-1 text-xs font-bold tracking-[0.12em] text-[#888888] transition-all duration-300 top-2'
                : 'pointer-events-none absolute left-5 z-[1] bg-black px-1 text-sm font-bold text-[#888888] transition-all duration-300 top-[19px] group-focus-within:top-2 group-focus-within:text-xs group-focus-within:tracking-[0.12em]'
            }>
              {fieldLabels.destination}
            </span>
            <input className={getFieldClassName('destination')} type="text" name="destination" value={destination}
              onChange={handleDestinationChange} placeholder=" " {...getValidationProps('destination')} />
          </div>
          {renderError('destination')}
          <div className="mx-0 mb-0 mt-[-2px] text-xs font-bold leading-snug text-[#CCCCCC]">
            <span className="text-white">Live Weather: </span>
            {cleanDestination === '' && 'Enter a destination to load weather.'}
            {cleanDestination !== '' && weatherLookup.isLoading && 'Fetching weather...'}
            {hasLoadedWeather && `${weatherLookup.data.weather}, ${weatherLookup.data.temperature}°C`}
            {cleanDestination !== '' && !weatherLookup.isLoading && !hasLoadedWeather &&
              (weatherLookup.errorMessage || 'Weather data is required before prediction.')}
          </div>
        </label>

        {/* ── Vehicle combobox — col-span-2 ───────────────────── */}
        <div className="col-span-2 grid min-w-0 gap-2.5 max-[760px]:col-span-1">
          <VehicleCombobox
            value={tripDetails.vehicleName}
            onChange={(name) => setTripDetails((d) => ({ ...d, vehicleName: name }))}
            onSelect={handleVehicleSelect}
            error={errors.vehicleName}
          />
          {renderError('vehicleName')}
        </div>

        {/* ── Generic editable fields ─────────────────────────── */}
        {
          fieldDefinitions.map((field) => (
            <label className="grid min-w-0 gap-2.5" key={field.name}>
              <div className="group relative">
                <span className={getFloatingLabelClassName(field)}>{fieldLabels[field.name]}</span>
                {field.type === 'select' ? (
                  <select
                    className={`${getFieldClassName(field.name)} cursor-pointer appearance-none pr-11 [&_option]:bg-black [&_option]:text-white`}
                    name={field.name} value={tripDetails[field.name]} onChange={handleChange} {...getValidationProps(field.name)}
                  >
                    <option value="">{field.placeholder}</option>
                    {field.options.map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
                  </select>
                ) : (
                  <input className={getFieldClassName(field.name)} type={field.type} name={field.name}
                    value={tripDetails[field.name]} onChange={handleChange}
                    min={field.min} step={field.step} placeholder=" " {...getValidationProps(field.name)} />
                )}
                {field.type === 'select' && (
                  <span className="pointer-events-none absolute right-5 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border-b border-r border-white/70" />
                )}
              </div>
              {renderError(field.name)}
            </label>
          ))
        }

        {/* ── Route distance badge ─────────────────────────────── */}
        <div className="col-span-full">
          <div className="flex flex-wrap items-center gap-3 rounded-[16px] border border-white/10 bg-white/[0.03] px-5 py-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#888888]">Route Distance</span>
            <span className="text-base font-black text-white">
              {hasRouteDistance ? `${routeDistanceKm.toFixed(1)} km` : '--'}
            </span>
            <span className="text-xs font-semibold text-[#888888]">
              {hasRouteDistance
                ? 'auto-calculated from OSRM route — used for prediction'
                : 'enter origin & destination above to calculate automatically'}
            </span>
            {errors.routeDistance && (
              <span className="ml-auto text-xs font-bold text-[#CCCCCC]">{errors.routeDistance}</span>
            )}
          </div>
        </div>

        {/* ── Buttons ──────────────────────────────────────────── */}
        <div className="col-span-full mt-4 flex justify-end gap-3 max-[520px]:flex-col-reverse">
          <motion.button
            className="min-h-12 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 font-extrabold text-white transition disabled:cursor-not-allowed disabled:opacity-50 max-[520px]:w-full"
            type="button" disabled={status.isLoading}
            whileHover={!status.isLoading ? { scale: 1.03, y: -2 } : undefined}
            whileTap={!status.isLoading ? { scale: 0.98 } : undefined}
            onClick={() => {
              setTripDetails(initialTripDetails);
              setOrigin(''); setDestination('');
              setWeatherLookup({ isLoading: false, errorMessage: '', data: null, destination: '' });
              setErrors({});
              setStatus({ isLoading: false, successMessage: '', errorMessage: '' });
            }}
          >
            Reset
          </motion.button>
          <motion.button
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-white bg-white px-7 py-3 font-black text-black shadow-[0_24px_70px_rgba(255,255,255,0.14)] transition disabled:cursor-not-allowed disabled:opacity-60 max-[520px]:w-full"
            type="submit" disabled={isPredictionDisabled}
            whileHover={!isPredictionDisabled ? { scale: 1.04, y: -2 } : undefined}
            whileTap={!isPredictionDisabled ? { scale: 0.98 } : undefined}
          >
            {status.isLoading && (
              <span className="h-4 w-4 rounded-full border-2 border-black/25 border-t-black motion-safe:animate-spin" aria-hidden="true" />
            )}
            {status.isLoading ? 'Analyzing...' : 'Predict Trip Insights'}
          </motion.button>
        </div>

        {/* ── Status messages ─────────────────────────────────── */}
        {
          (status.successMessage || status.errorMessage) && (
            <div className="col-span-full">
              {status.successMessage && (
                <p className="m-0 rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm font-bold text-white">
                  {status.successMessage}
                </p>
              )}
              {status.errorMessage && (
                <p className="m-0 rounded-2xl border border-white/20 bg-white/[0.06] px-4 py-3 text-sm font-bold text-[#CCCCCC]">
                  {status.errorMessage}
                </p>
              )}
            </div>
          )
        }
      </form >
    </motion.section >
  );
}

export default TripForm;
