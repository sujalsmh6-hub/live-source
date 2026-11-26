import { useEffect, useRef, useState } from 'react';
import './App.css';

function CompassIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m15.7 8.3-2.4 5-5 2.4 2.4-5 5-2.4Z" />
    </svg>
  );
}

function App() {
  const [tracking, setTracking] = useState(false);
  const [position, setPosition] = useState(null);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const watchId = useRef(null);

  useEffect(() => () => {
    if (watchId.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
    }
  }, []);

  const stopTracking = () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setTracking(false);
  };

  const startTracking = () => {
    if (!navigator.geolocation) {
      setError('Location services are not supported by this browser.');
      return;
    }

    setError('');
    setTracking(true);
    watchId.current = navigator.geolocation.watchPosition(
      (location) => {
        setPosition(location.coords);
        setUpdatedAt(new Date(location.timestamp));
        setError('');
      },
      (locationError) => {
        const messages = {
          1: 'Location permission was denied. Allow location access in your browser settings to track your position.',
          2: 'Your location is currently unavailable. Check your device location settings and try again.',
          3: 'Finding your location timed out. Try again in an area with a clearer GPS signal.',
        };
        setError(messages[locationError.code] || 'Unable to retrieve your location.');
        stopTracking();
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
    );
  };

  const formatCoordinate = (value) => (
    typeof value === 'number' ? value.toFixed(6) : '--'
  );
  const formatMeasure = (value, digits = 0) => (
    typeof value === 'number' ? value.toFixed(digits) : '--'
  );
  const mapUrl = position
    ? `https://www.openstreetmap.org/?mlat=${position.latitude}&mlon=${position.longitude}#map=16/${position.latitude}/${position.longitude}`
    : null;

  return (
    <main className="tracker">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Waypoint home">
          <span className="brand-mark"><CompassIcon /></span>
          <span>waypoint<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-note">
          <span className={`status-dot ${tracking ? 'is-live' : ''}`} />
          {tracking ? 'TRACKING ACTIVE' : 'GPS TRACKER'}
        </div>
      </header>

      <section className="dashboard">
        <div className="intro">
          <div className="eyebrow"><span /> YOUR PERSONAL GPS</div>
          <h1>Know where<br />you <em>are.</em></h1>
          <p className="intro-copy">
            Get your live coordinates and GPS signal details, right from your browser.
          </p>

          <div className="action-area">
            <button
              className={`track-button ${tracking ? 'stop-button' : ''}`}
              onClick={tracking ? stopTracking : startTracking}
              type="button"
            >
              <span className="button-icon">{tracking ? '■' : '⌖'}</span>
              {tracking ? 'Stop tracking' : 'Find my location'}
              {!tracking && <span className="button-arrow">↗</span>}
            </button>
            <p className="privacy-note">
              <span aria-hidden="true">▣</span> Your location stays on this device.
            </p>
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}

          <div className="coordinate-panel">
            <div className="section-label">CURRENT POSITION</div>
            <div className="coordinate-row">
              <span className="coordinate-axis">LAT</span>
              <span className="coordinate-value">{formatCoordinate(position?.latitude)}</span>
              <span className="coordinate-direction">
                {position ? (position.latitude >= 0 ? 'N' : 'S') : '—'}
              </span>
            </div>
            <div className="coordinate-row">
              <span className="coordinate-axis">LNG</span>
              <span className="coordinate-value">{formatCoordinate(position?.longitude)}</span>
              <span className="coordinate-direction">
                {position ? (position.longitude >= 0 ? 'E' : 'W') : '—'}
              </span>
            </div>
            <div className="position-divider" />
            <div className="position-footer">
              <span><span className="tiny-dot" /> {position ? 'POSITION ACQUIRED' : 'WAITING FOR GPS'}</span>
              {updatedAt && <time dateTime={updatedAt.toISOString()}>{updatedAt.toLocaleTimeString()}</time>}
            </div>
          </div>
        </div>

        <div className={`map-card ${position ? 'has-position' : ''}`}>
          <div className="map-topline">
            <span className="map-label"><span className="map-pin">⌖</span> LIVE POSITION</span>
            {position && <span className="live-badge"><span /> LIVE</span>}
          </div>
          <div className="map-art" aria-label={position ? 'Map view of your current location' : 'Map preview waiting for location'}>
            <div className="map-grid" />
            <div className="map-river" />
            <div className="map-road road-one" />
            <div className="map-road road-two" />
            <div className="map-road road-three" />
            <div className="map-road road-four" />
            <span className="map-street street-one">NORTH AVENUE</span>
            <span className="map-street street-two">PARK STREET</span>
            <span className="map-street street-three">RIVER ROAD</span>
            <div className="map-target">
              <span className="target-pulse" />
              <span className="target-core">{position ? '⌖' : '?'}</span>
            </div>
            {!position && (
              <div className="map-empty">
                <span className="empty-compass"><CompassIcon /></span>
                <span>YOUR LOCATION WILL APPEAR HERE</span>
              </div>
            )}
            {mapUrl && (
              <a className="map-link" href={mapUrl} target="_blank" rel="noreferrer">
                OpenStreetMap <span>↗</span>
              </a>
            )}
            <span className="map-scale"><i /> 200 m</span>
          </div>
          <div className="map-caption">
            <div className="caption-icon"><CompassIcon /></div>
            <div>
              <span className="section-label">GPS SIGNAL</span>
              <strong>{position ? 'Location found' : 'Ready when you are'}</strong>
            </div>
            <span className="signal-indicator" aria-label={position ? 'GPS signal acquired' : 'Waiting for GPS signal'}>
              <i /><i /><i /><i />
            </span>
          </div>
        </div>

        <section className="details" aria-label="Location details">
          <div className="details-heading">
            <span className="section-label">LOCATION DETAILS</span>
            <span className="details-caption">Updates automatically</span>
          </div>
          <div className="detail-grid">
            <div className="detail-card">
              <span className="detail-icon">◎</span>
              <span className="detail-name">ACCURACY</span>
              <strong>{position ? `${formatMeasure(position.accuracy)} m` : '--'}</strong>
              <span className="detail-foot">GPS precision</span>
            </div>
            <div className="detail-card">
              <span className="detail-icon">↗</span>
              <span className="detail-name">ALTITUDE</span>
              <strong>{position?.altitude == null ? '--' : `${formatMeasure(position.altitude)} m`}</strong>
              <span className="detail-foot">Above sea level</span>
            </div>
            <div className="detail-card">
              <span className="detail-icon">⌁</span>
              <span className="detail-name">SPEED</span>
              <strong>{position?.speed == null ? '--' : `${formatMeasure(position.speed * 3.6, 1)}`}</strong>
              <span className="detail-foot">km/h</span>
            </div>
            <div className="detail-card">
              <span className="detail-icon">➤</span>
              <span className="detail-name">HEADING</span>
              <strong>{position?.heading == null ? '--' : `${formatMeasure(position.heading)}°`}</strong>
              <span className="detail-foot">Direction of travel</span>
            </div>
          </div>
        </section>
      </section>

      <footer className="page-footer">
        <span>WAYPOINT <span className="brand-period">.</span></span>
        <span>Made for wherever you’re headed.</span>
        <span>LOCATION DATA NEVER LEAVES YOUR DEVICE</span>
      </footer>
    </main>
  );
}

export default App;
