import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

/**
 * Complaint density heatmap: green (low) → saffron/orange (medium) → red (high).
 */
function MapHeatLayer({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) {
      return undefined;
    }

    const heat = L.heatLayer(points, {
      radius: 42,
      blur: 30,
      maxZoom: 14,
      max: 1.15,
      gradient: {
        0.0: '#138808',
        0.35: '#66bb6a',
        0.55: '#FF9933',
        0.8: '#e65100',
        1.0: '#b71c1c',
      },
    });

    map.addLayer(heat);
    return () => {
      map.removeLayer(heat);
    };
  }, [map, points]);

  return null;
}

export default MapHeatLayer;
