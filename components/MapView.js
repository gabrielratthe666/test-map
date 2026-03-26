"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";

function RecenterMap({ selectedGarage }) {
  const map = useMap();

  useEffect(() => {
    if (!selectedGarage) return;
    map.flyTo([selectedGarage.lat, selectedGarage.lng], 9, {
      duration: 1.2,
    });
  }, [selectedGarage, map]);

  return null;
}

function MapClickHandler({ onAddFromMap }) {
  useMapEvents({
    click(e) {
      onAddFromMap(e.latlng);
    },
  });

  return null;
}

function getMarkerStyle(status, isSelected) {
  const base = {
    radius: isSelected ? 14 : 11,
    weight: isSelected ? 4 : 2,
    color: "#ffffff",
    fillOpacity: 0.9,
  };

  switch (status) {
    case "Client":
      return { ...base, fillColor: "#22c55e" };
    case "À relancer":
      return { ...base, fillColor: "#fb923c" };
    case "À appeler":
      return { ...base, fillColor: "#facc15" };
    case "Visite":
      return { ...base, fillColor: "#38bdf8" };
    default:
      return { ...base, fillColor: "#d946ef" };
  }
}

export default function MapView({ garages, selectedGarage, onSelectGarage, onAddFromMap }) {
  return (
    <MapContainer
      center={[46.8139, -71.2082]}
      zoom={6}
      minZoom={4}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors &copy; CARTO'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />

      <RecenterMap selectedGarage={selectedGarage} />
      <MapClickHandler onAddFromMap={onAddFromMap} />

      {garages.map((garage) => {
        const selected = selectedGarage?.id === garage.id;
        return (
          <CircleMarker
            key={garage.id}
            center={[garage.lat, garage.lng]}
            pathOptions={getMarkerStyle(garage.status, selected)}
            eventHandlers={{ click: () => onSelectGarage(garage) }}
          >
            <Popup>
              <div style={{ color: "#111", minWidth: 200 }}>
                <strong>{garage.name}</strong>
                <br />
                {garage.city}
                <br />
                Statut: {garage.status}
                <br />
                Contact: {garage.contact}
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
