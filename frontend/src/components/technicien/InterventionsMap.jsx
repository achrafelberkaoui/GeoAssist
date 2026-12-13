import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";

import { useEffect } from "react";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";

const technicienIcon = divIcon({
  className: "",
  html: `
    <div style="
      background:#2563eb;
      width:18px;
      height:18px;
      border:3px solid white;
      border-radius:50%;
      box-shadow:0 1px 5px #555;
    "></div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const interventionIcon = divIcon({
  className: "",
  html: `
    <div style="
      background:#dc2626;
      width:18px;
      height:18px;
      border:3px solid white;
      border-radius:50%;
      box-shadow:0 1px 5px #555;
    "></div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function MapCenter({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, 13);
    }
  }, [position, map]);

  return null;
}

export default function InterventionsMap({
  positionTechnicien,
  interventions,
}) {
  if (!positionTechnicien) {
    return (
      <div className="map-empty">Position du technicien indisponible.</div>
    );
  }

  const centre = [
    positionTechnicien.coordinates[1],
    positionTechnicien.coordinates[0],
  ];

  return (
    <div className="interventions-map">
      <MapContainer
        center={centre}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: "420px", width: "100%" }}
      >
        <MapCenter position={centre} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={centre} icon={technicienIcon}>
          <Popup>
            <strong>Ma position</strong>
            <br />
            Technicien
          </Popup>
        </Marker>

        {interventions.map((intervention) => {
          const coordinates = intervention.localisation?.coordinates;

          if (!coordinates || coordinates.length !== 2) {
            return null;
          }

          const position = [coordinates[1], coordinates[0]];

          return (
            <Marker
              key={intervention._id}
              position={position}
              icon={interventionIcon}
            >
              <Popup>
                <strong>{intervention.titre}</strong>
                <br />
                Site : {intervention.site?.nom}
                <br />
                Secteur : {intervention.secteur?.libelle}
                <br />
                Distance : {intervention.distanceKm} km
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      <div className="map-legend">
        <span>
          <i className="legend-technicien"></i>
          Ma position
        </span>

        <span>
          <i className="legend-intervention"></i>
          Interventions proches
        </span>
      </div>
    </div>
  );
}
