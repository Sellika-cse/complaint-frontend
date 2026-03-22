import { useMemo } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import MapHeatLayer from '../components/MapHeatLayer';

const dummyComplaints = [
  { id: 1, text: 'Garbage not collected near village market.', category: 'Garbage', severity: 'high', position: [28.6139, 77.209] },
  { id: 2, text: 'Waste thrown near school ground.', category: 'Water', severity: 'medium', position: [19.076, 72.8777] },
  { id: 3, text: 'Drainage area has plastic waste.', category: 'Road', severity: 'low', position: [13.0827, 80.2707] },
  { id: 4, text: 'Overflowing dustbin near bus stand.', category: 'Garbage', severity: 'high', position: [22.5726, 88.3639] },
  { id: 5, text: 'Roadside littering near water tank.', category: 'Road', severity: 'medium', position: [17.385, 78.4867] },
];

const severityColors = {
  high: '#c62828',
  medium: '#FF9933',
  low: '#138808',
};

function severityToHeatIntensity(sev) {
  if (sev === 'high') return 1;
  if (sev === 'medium') return 0.55;
  return 0.28;
}

function MapPage({ complaints = [], t }) {
  const markers = useMemo(() => buildMarkers(complaints, t), [complaints, t]);

  const heatPoints = useMemo(
    () => markers.map((m) => [m.position[0], m.position[1], severityToHeatIntensity(m.severity)]),
    [markers]
  );

  return (
    <main className="map-page-container">
      <section className="card map-page-card map-page-india">
        <h1>📍 {t.mapTitle}</h1>
        <p className="map-page-sub">
          {t.mapTapHint} · {t.totalMarkers}: {markers.length}
        </p>

        <div className="map-legend map-legend-row">
          <span className="legend-title">{t.legendSeverity}</span>
          <span className="legend-item">
            <i style={{ background: severityColors.high }} /> {t.severityHigh}
          </span>
          <span className="legend-item">
            <i style={{ background: severityColors.medium }} /> {t.severityMedium}
          </span>
          <span className="legend-item">
            <i style={{ background: severityColors.low }} /> {t.severityLow}
          </span>
          <span className="legend-divider" aria-hidden />
          <span className="legend-title">{t.heatmapLegend}</span>
          <span className="legend-gradient-bar" title={t.heatmapHint} />
        </div>

        <MapContainer center={[22.5937, 78.9629]} zoom={5} scrollWheelZoom className="map-page-map">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapHeatLayer points={heatPoints} />
          {markers.map((complaint, index) => (
            <Marker
              key={complaint.id ?? `${complaint.text}-${index}`}
              position={complaint.position}
              icon={createSeverityIcon(complaint.severity)}
            >
              <Popup>
                <div className="map-popup-body">
                  <p className="map-popup-text">{complaint.text}</p>
                  <p>
                    <strong>{t.category}:</strong> {complaint.category || t.notAvailable}
                  </p>
                  <p>
                    <strong>{t.severity}:</strong> {formatSeverityLabel(complaint.severity, t)}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </section>
    </main>
  );
}

function formatSeverityLabel(sev, t) {
  if (sev === 'high') return t.severityHigh;
  if (sev === 'medium') return t.severityMedium;
  return t.severityLow;
}

function buildMarkers(complaints, t) {
  if (!Array.isArray(complaints) || complaints.length === 0) {
    return dummyComplaints;
  }

  const mapped = complaints.map((item, index) => {
    const severity = normalizeSeverity(item.severity || item.urgency);
    const text = item.complaint_text || item.text || t.noComplaintText;
    const category = item.category || t.notAvailable;
    const position = getCoordinates(item, index);

    return {
      id: item.id,
      text,
      category,
      severity,
      position,
    };
  });

  return mapped.length > 0 ? mapped : dummyComplaints;
}

function getCoordinates(item, index) {
  if (typeof item.latitude === 'number' && typeof item.longitude === 'number') {
    return [item.latitude, item.longitude];
  }

  if (Array.isArray(item.coordinates) && item.coordinates.length >= 2) {
    const lat = Number(item.coordinates[0]);
    const lng = Number(item.coordinates[1]);
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
      return [lat, lng];
    }
  }

  return dummyComplaints[index % dummyComplaints.length].position;
}

function createSeverityIcon(severity) {
  const color = severityColors[severity] || severityColors.low;
  return new L.DivIcon({
    className: 'map-page-marker',
    html: `<span style="background:${color};"></span>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function normalizeSeverity(value = '') {
  const lowered = String(value).toLowerCase();
  if (lowered.includes('high')) return 'high';
  if (lowered.includes('medium')) return 'medium';
  return 'low';
}

export default MapPage;
