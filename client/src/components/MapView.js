import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents
} from "react-leaflet";

import L from "leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";

import markerIcon from "../assets/marker-icon.png";
import markerIcon2x from "../assets/marker-icon-2x.png";
import markerShadow from "../assets/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow
});

function FollowUser({
  followUser,
  position
}) {
  const map = useMap();

  useEffect(() => {
    if (followUser && position) {
      map.setView(position, map.getZoom(), {
        animate: true
      });
    }
  }, [followUser, position, map]);

  return null;
}

function DisableFollowOnDrag({ onDrag }) {
  useMapEvents({
    dragstart: onDrag
  });

  return null;
}

function getDistanceInMeters(lat1, lon1, lat2, lon2) {
  const earthRadius = 6371e3;
  const firstLat = lat1 * Math.PI / 180;
  const secondLat = lat2 * Math.PI / 180;
  const latDiff = (lat2 - lat1) * Math.PI / 180;
  const lonDiff = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(latDiff / 2) * Math.sin(latDiff / 2) +
    Math.cos(firstLat) *
      Math.cos(secondLat) *
      Math.sin(lonDiff / 2) *
      Math.sin(lonDiff / 2);

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getVehicleIcon(mode, heading) {
  const vehicleSymbol = {
    car: "&#128663;",
    bike: "&#127949;",
    bus: "&#128652;",
    train: "&#128646;",
    flight: "&#9992;"
  }[mode] || "&#128663;";

  return L.divIcon({
    className: "",
    html: `
      <div class="vehicle-marker" style="transform: rotate(${heading || 0}deg)">
        <span style="transform: rotate(-${heading || 0}deg)">${vehicleSymbol}</span>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -20]
  });
}

function MapView({
  toCity,
  mode,
  destinationLat,
  destinationLon,
  theme = "light",
  onRouteInfo
}) {
  const [toCoords, setToCoords] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [heading, setHeading] = useState(0);
  const [route, setRoute] = useState([]);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [offRoute, setOffRoute] = useState(false);
  const [followUser, setFollowUser] = useState(true);
  const watchRef = useRef(null);

  const vehicleIcon = useMemo(
    () => getVehicleIcon(mode, heading),
    [mode, heading]
  );

  useEffect(() => {
    if (!navigator.geolocation) {
      return undefined;
    }

    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLocation([
          pos.coords.latitude,
          pos.coords.longitude
        ]);

        if (typeof pos.coords.heading === "number" && !Number.isNaN(pos.coords.heading)) {
          setHeading(pos.coords.heading);
        }
      },
      () => {
        console.log("Location access is needed for live navigation.");
      },
      {
        enableHighAccuracy: true
      }
    );

    return () => {
      if (watchRef.current) {
        navigator.geolocation.clearWatch(watchRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (destinationLat && destinationLon) {
      setToCoords([
        destinationLat,
        destinationLon
      ]);
      return;
    }

    const fetchCoords = async () => {
      try {
        const city = toCity.split(",")[0];
        const res = await axios.get(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`
        );

        if (!res.data.length) {
          return;
        }

        setToCoords([
          parseFloat(res.data[0].lat),
          parseFloat(res.data[0].lon)
        ]);
      } catch (err) {
        console.log(err);
      }
    };

    if (toCity) {
      fetchCoords();
    }
  }, [
    toCity,
    destinationLat,
    destinationLon
  ]);

  useEffect(() => {
    const fetchRoute = async () => {
      if (!userLocation || !toCoords) {
        return;
      }

      try {
        const profile = mode === "bike" ? "cycling" : "driving";
        const res = await axios.get(
          `https://router.project-osrm.org/route/v1/${profile}/${userLocation[1]},${userLocation[0]};${toCoords[1]},${toCoords[0]}?overview=full&geometries=geojson`
        );
        const data = res.data.routes[0];
        const km = data.distance / 1000;
        let minutes = data.duration / 60;

        if (mode === "bus") {
          minutes *= 1.3;
        }

        if (mode === "train") {
          minutes = km * 0.9;
        }

        if (mode === "flight") {
          minutes = km * 0.25;
        }

        const nextRoute = data.geometry.coordinates.map((coord) => [
          coord[1],
          coord[0]
        ]);

        setDistance(km.toFixed(2));
        setDuration(Math.round(minutes));
        setRoute(nextRoute);

        if (onRouteInfo) {
          onRouteInfo({
            distance: km.toFixed(2),
            duration: Math.round(minutes)
          });
        }
      } catch (err) {
        console.log(err);
      }
    };

    fetchRoute();
  }, [
    userLocation,
    toCoords,
    mode,
    onRouteInfo
  ]);

  useEffect(() => {
    if (!userLocation || route.length === 0) {
      return;
    }

    const nearest = route.reduce((closest, point) => {
      const distanceToPoint = getDistanceInMeters(
        userLocation[0],
        userLocation[1],
        point[0],
        point[1]
      );

      return Math.min(closest, distanceToPoint);
    }, Infinity);

    setOffRoute(nearest > 250);
  }, [
    userLocation,
    route
  ]);

  return (
    <div className="map-view-shell">
      {offRoute && (
        <div className="route-alert">
          You left the route. Recalculating...
        </div>
      )}

      {distance && (
        <div className="route-summary">
          <strong>Distance:</strong> {distance} km | <strong>ETA:</strong> {duration} mins
        </div>
      )}

      {!followUser && userLocation && (
        <button
          className="recenter-btn"
          type="button"
          onClick={() => setFollowUser(true)}
        >
          Re-Centre
        </button>
      )}

      <MapContainer
        center={userLocation || [28.6139, 77.2090]}
        zoom={13}
        style={{
          height: "100%",
          width: "100%"
        }}
      >
        <DisableFollowOnDrag onDrag={() => setFollowUser(false)} />
        <FollowUser
          followUser={followUser}
          position={userLocation}
        />

        <TileLayer
          url={
            theme === "dark"
              ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          }
        />

        {userLocation && (
          <Marker
            position={userLocation}
            icon={vehicleIcon}
          >
            <Popup>
              Your {mode} location
            </Popup>
          </Marker>
        )}

        {toCoords && (
          <Marker position={toCoords}>
            <Popup>
              {toCity}
            </Popup>
          </Marker>
        )}

        {route.length > 0 && (
          <Polyline
            positions={route}
            pathOptions={{
              color: theme === "dark" ? "#68d4bd" : "#176a73",
              weight: 5
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}

export default MapView;
