import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";
import "./SiteMap.css";

const siteIcon = L.divIcon({
  className: "custom-site-marker",
  html: '<div class="site-marker-pin"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 24],
});

const SiteLocationMap = ({ site }) => {
  const coordinates = site.localisation?.coordinates;

  if (!coordinates || coordinates.length !== 2) {
    return <p>La position de ce site n'est pas disponible.</p>;
  }

  const [longitude, latitude] = coordinates;

  return (
    <div className="site-map-container">
      <MapContainer
        center={[latitude, longitude]}
        zoom={15}
        scrollWheelZoom={true}
        className="site-map"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={[latitude, longitude]} icon={siteIcon}>
          <Popup>
            <strong>{site.nom}</strong>
            <br />
            {site.adresse}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default SiteLocationMap;
