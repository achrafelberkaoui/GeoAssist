import { useMapEvents, Marker, TileLayer, MapContainer } from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";
import "./SiteMap.css";

const siteIcon = L.divIcon({
  className: "custom-site-marker",
  html: '<div class="site-marker-pin"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 24],
});

const MapClickHandler = ({ onPositionSelect }) => {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng;

      onPositionSelect({
        latitude: lat,
        longitude: lng,
      });
    },
  });

  return null;
};

const SiteMap = ({ position, onPositionSelect }) => {
  const defaultCenter = [32.251634, -8.53282];

  return (
    <div className="site-map-container">
      <MapContainer
        center={
          position ? [position.latitude, position.longitude] : defaultCenter
        }
        zoom={13}
        scrollWheelZoom={true}
        className="site-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onPositionSelect={onPositionSelect} />

        {position && (
          <Marker
            position={[position.latitude, position.longitude]}
            icon={siteIcon}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default SiteMap;
