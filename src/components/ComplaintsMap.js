import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';

const severityColor = {
  low: '#66bb6a',
  medium: '#ffa726',
  high: '#ef5350',
};

function ComplaintsMap({ complaints, t }) {
  const mappedComplaints = complaints.map((item, index) => {
    const severity = normalizeSeverity(item.severity);
    const coords = extractCoords(item, index);
    return {
      ...item,
      severityLevel: severity,
      position: coords,
    };
  });

  return (
    <section className="card map-wrapper">
      <h2>{t.mapTitle}</h2>
      <p>{t.mapHint}</p>
      <MapContainer center={[11.0168, 76.9558]} zoom={11} scrollWheelZoom className="map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mappedComplaints.map((item, index) => (
          <Marker
            key={item.id || `${item.complaint_text}-${index}`}
            position={item.position}
            icon={createColorIcon(item.severityLevel)}
          >
            <Popup>
              <strong>{item.category || 'General'}</strong>
              <br />
              {item.complaint_text || item.text || 'N/A'}
              <br />
              {t.severity}: {item.severity || 'N/A'}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </section>
  );
}

function normalizeSeverity(value = '') {
  const lowered = String(value).toLowerCase();
  if (lowered.includes('high')) return 'high';
  if (lowered.includes('medium')) return 'medium';
  return 'low';
}

function extractCoords(item, index) {
  if (typeof item.latitude === 'number' && typeof item.longitude === 'number') {
    return [item.latitude, item.longitude];
  }

  if (Array.isArray(item.coordinates) && item.coordinates.length >= 2) {
    return [Number(item.coordinates[0]), Number(item.coordinates[1])];
  }

  const baseLat = 11.0168;
  const baseLng = 76.9558;
  const offset = (index % 8) * 0.01;
  return [baseLat + offset, baseLng + offset];
}

function createColorIcon(level) {
  const color = severityColor[level] || severityColor.low;
  return new L.DivIcon({
    className: 'severity-marker',
    html: `<span style="background:${color}"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

export default ComplaintsMap;
