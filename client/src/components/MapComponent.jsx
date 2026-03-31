import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for default marker icons in Leaflet + React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const LocationMarker = ({ position, setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition([e.latlng.lat, e.latlng.lng]);
        },
    });

    return position === null ? null : (
        <Marker position={position} />
    );
};

const RecenterMap = ({ position }) => {
    const map = useMap();
    useEffect(() => {
        if (position) {
            map.setView(position, 13);
        }
    }, [position, map]);
    return null;
};

const MapComponent = ({ position, setPosition, readOnly = false, markers = [] }) => {
    const defaultPosition = [17.3850, 78.4867]; // Hyderabad

    useEffect(() => {
        if (!position && !readOnly) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setPosition([pos.coords.latitude, pos.coords.longitude]),
                () => console.log("Geolocation blocked")
            );
        }
    }, [position, setPosition, readOnly]);

    return (
        <MapContainer center={position || defaultPosition} zoom={13} style={{ height: '100%', width: '100%', borderRadius: '12px' }}>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {!readOnly && <LocationMarker position={position} setPosition={setPosition} />}
            {readOnly && position && <Marker position={position} />}
            {markers.map((m, i) => (
                <Marker key={i} position={m.position}>
                    {m.popup}
                </Marker>
            ))}
            {position && <RecenterMap position={position} />}
        </MapContainer>
    );
};

export default MapComponent;
