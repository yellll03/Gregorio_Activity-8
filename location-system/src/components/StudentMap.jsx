import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { COLORS } from '../theme';

// Vite bundles marker images with hashed filenames, which breaks Leaflet's
// default icon URL lookup. Point Leaflet at the bundled asset URLs instead.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [14.5995, 120.9842]; // Metro Manila
const DEFAULT_ZOOM = 12;

function FlyToFocused({ focusedStudent, markerRefs }) {
  const map = useMap();

  useEffect(() => {
    if (!focusedStudent) return;

    map.flyTo([focusedStudent.latitude, focusedStudent.longitude], 15, {
      duration: 1.2,
    });

    const marker = markerRefs.current[focusedStudent.id];
    if (marker) {
      marker.openPopup();
    }
  }, [focusedStudent, map, markerRefs]);

  return null;
}

// Tailwind's flex layout finishes sizing the map container slightly after
// Leaflet's first measurement, which leaves markers misplaced until the map
// is told its container actually resized.
function InvalidateSizeOnMount() {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 100);
    return () => clearTimeout(timer);
  }, [map]);

  return null;
}

function StudentMap({ students, focusedStudent }) {
  const markerRefs = useRef({});

  return (
    <div
      className="flex h-full flex-col rounded-4 border p-4"
      style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
    >
      <h2 className="mb-1 fs-5 fw-bold" style={{ color: COLORS.text }}>
        Student Location
      </h2>
      <p className="mb-3 small" style={{ color: COLORS.textMuted }}>
        Registered locations appear here.
      </p>

      <div className="flex-grow-1 rounded-3 overflow-hidden" style={{ minHeight: '360px' }}>
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={DEFAULT_ZOOM}
          style={{ height: '100%', width: '100%', minHeight: '360px' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {students.map((student) => (
            <Marker
              key={student.id}
              position={[student.latitude, student.longitude]}
              ref={(ref) => {
                if (ref) markerRefs.current[student.id] = ref;
                else delete markerRefs.current[student.id];
              }}
              eventHandlers={{
                mouseover: (event) => event.target.openPopup(),
                mouseout: (event) => event.target.closePopup(),
              }}
            >
              <Popup>
                <div>
                  <strong>
                    {student.firstname} {student.lastname}
                  </strong>
                  <br />
                  {student.course}
                  <br />
                  {student.email}
                  <br />
                  {student.address}
                  <br />
                  <span className="text-muted font-mono">
                    {student.latitude.toFixed(5)}, {student.longitude.toFixed(5)}
                  </span>
                </div>
              </Popup>
            </Marker>
          ))}

          <InvalidateSizeOnMount />
          <FlyToFocused focusedStudent={focusedStudent} markerRefs={markerRefs} />
        </MapContainer>
      </div>
    </div>
  );
}

export default StudentMap;
