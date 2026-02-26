import { useState } from 'react';
import { getCurrentWeather, EPA_AQI_LABELS } from './services/weatherApi';

const TABS = ['Current', 'Forecast', 'Air Quality'];

export default function App() {
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState(null);
  const [activeTab, setActiveTab] = useState('Current');
  const [units, setUnits] = useState('metric');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (unitOverride) => {
    const q = query.trim();
    if (!q) return;
    setError(null);
    setLoading(true);
    try {
      const u = unitOverride ?? units;
      const unitParam = u === 'metric' ? 'm' : 'f';
      const data = await getCurrentWeather(q, unitParam);
      setWeather(data);
    } catch (e) {
      setError(e.message || 'Search failed. Please try again.');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const tempUnit = units === 'metric' ? '°C' : '°F';
  const speedUnit = units === 'metric' ? 'km/h' : 'mph';

  return (
    <div className="app">
      <header style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Weather
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Powered by <a href="https://weatherstack.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>Weatherstack</a>
        </p>
      </header>

      <div className="search-wrap">
        <input
          type="text"
          className="search-input"
          placeholder="City (e.g. Bengaluru, London, New York)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          Press Enter to get weather
        </p>
      </div>

      {weather && (
        <>
          <div className="unit-toggle">
            <span>Units:</span>
            {['metric', 'imperial'].map((u) => (
              <button
                key={u}
                type="button"
                className={`unit-btn ${units === u ? 'active' : ''}`}
                onClick={() => {
                  setUnits(u);
                  if (query.trim()) handleSearch(u);
                }}
              >
                {u === 'metric' ? '°C' : '°F'}
              </button>
            ))}
          </div>

          <div className="tabs">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </>
      )}

      <main className="panel glass">
        {loading && (
          <div className="msg">
            <div className="loading-spinner" />
            Loading…
          </div>
        )}
        {error && <div className="msg error">{error}</div>}
        {!loading && !error && weather && activeTab === 'Current' && (
          <CurrentWeatherView data={weather} tempUnit={tempUnit} speedUnit={speedUnit} />
        )}
        {!loading && !error && weather && activeTab === 'Forecast' && (
          <ForecastPlaceholder />
        )}
        {!loading && !error && weather && activeTab === 'Air Quality' && (
          <AirQualityView data={weather} />
        )}
        {!weather && !loading && !error && (
          <div className="msg">
            Type a city name and press <strong>Enter</strong> to get weather.
          </div>
        )}
      </main>
    </div>
  );
}

function CurrentWeatherView({ data, tempUnit, speedUnit }) {
  const loc = data.location || {};
  const cur = data.current || {};
  const desc = Array.isArray(cur.weather_descriptions) ? cur.weather_descriptions[0] : cur.weather_descriptions;
  const iconUrl = Array.isArray(cur.weather_icons) ? cur.weather_icons[0] : cur.weather_icons;

  return (
    <>
      <h2>Current Weather</h2>
      <div className="current-hero">
        {iconUrl && (
          <img src={iconUrl} alt={desc || 'Weather'} className="weather-icon" />
        )}
        <div>
          <span className="temp">{cur.temperature != null ? Math.round(cur.temperature) : '—'}</span>
          <span className="unit">{tempUnit}</span>
        </div>
        <div className="desc">{desc || '—'}</div>
        <div className="location">{loc.name}{loc.country ? `, ${loc.country}` : ''}</div>
      </div>
      <div className="current-grid">
        <div className="current-card">
          <div className="value">{cur.feelslike != null ? Math.round(cur.feelslike) : '—'}{tempUnit}</div>
          <div className="label">Feels like</div>
        </div>
        <div className="current-card">
          <div className="value">{cur.humidity != null ? cur.humidity : '—'}%</div>
          <div className="label">Humidity</div>
        </div>
        <div className="current-card">
          <div className="value">{cur.pressure != null ? cur.pressure : '—'} mb</div>
          <div className="label">Pressure</div>
        </div>
        <div className="current-card">
          <div className="value">{cur.wind_speed != null ? cur.wind_speed : '—'} {speedUnit}</div>
          <div className="label">Wind speed</div>
        </div>
        <div className="current-card">
          <div className="value">{cur.visibility != null ? cur.visibility : '—'} km</div>
          <div className="label">Visibility</div>
        </div>
        <div className="current-card">
          <div className="value">{cur.cloudcover != null ? cur.cloudcover : '—'}%</div>
          <div className="label">Cloud cover</div>
        </div>
        <div className="current-card">
          <div className="value">{cur.uv_index != null ? cur.uv_index : '—'}</div>
          <div className="label">UV index</div>
        </div>
      </div>
      {cur.astro && (
        <div className="current-grid" style={{ marginTop: '1rem' }}>
          <div className="current-card">
            <div className="value">{cur.astro.sunrise}</div>
            <div className="label">Sunrise</div>
          </div>
          <div className="current-card">
            <div className="value">{cur.astro.sunset}</div>
            <div className="label">Sunset</div>
          </div>
        </div>
      )}
    </>
  );
}

function ForecastPlaceholder() {
  return (
    <>
      <h2>Forecast</h2>
      <div className="msg">
        <p>14-day weather forecast is available on the Weatherstack <strong>Professional</strong> plan.</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
          Your free plan includes real-time current weather and air quality.
        </p>
      </div>
    </>
  );
}

function AirQualityView({ data }) {
  const aq = data.current?.air_quality;
  if (!aq) {
    return (
      <>
        <h2>Air Quality</h2>
        <div className="msg">No air quality data for this location.</div>
      </>
    );
  }
  const epaIndex = parseInt(aq['us-epa-index'], 10) || 1;
  const info = EPA_AQI_LABELS[epaIndex] || EPA_AQI_LABELS[1];
  const components = [
    { name: 'CO', value: aq.co },
    { name: 'NO₂', value: aq.no2 },
    { name: 'O₃', value: aq.o3 },
    { name: 'SO₂', value: aq.so2 },
    { name: 'PM2.5', value: aq.pm2_5 },
    { name: 'PM10', value: aq.pm10 },
  ].filter((x) => x.value != null && x.value !== '');

  return (
    <>
      <h2>Air Quality (US-EPA)</h2>
      <div
        className="aqi-badge"
        style={{ background: info.color + '30', color: info.color, border: `2px solid ${info.color}` }}
      >
        AQI: {info.label}
      </div>
      <div className="pollution-grid">
        {components.map(({ name, value }) => (
          <div key={name} className="pollution-card">
            <div className="component-name">{name}</div>
            <div className="value">{value} μg/m³</div>
          </div>
        ))}
      </div>
    </>
  );
}
