import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icons - MOVED TO TOP
if (typeof window !== 'undefined') {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
  });
}

// ENHANCED Vehicle icon function - ULTRA VISIBLE
const createVehicleIcon = () => {
  return L.divIcon({
    html: `<div style="
      font-size: 32px;
      color: #00F260;
      text-shadow: 0 0 20px #00F260;
      display: block !important;
      opacity: 1 !important;
      visibility: visible !important;
      z-index: 9999 !important;
      position: relative !important;
      background: transparent !important;
      border: none !important;
      width: 40px !important;
      height: 40px !important;
      text-align: center !important;
      line-height: 40px !important;
      animation: vehicleGlow 2s infinite alternate !important;
    ">🚛</div>`,
    className: 'vehicle-marker neon-vehicle-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

// Route marker icon - ENHANCED
const createRouteMarkerIcon = (index, isStart = false, isEnd = false) => {
  const color = isStart ? '#00F260' : isEnd ? '#FF006E' : '#8E2DE2';
  const symbol = isStart ? '🚩' : isEnd ? '🏁' : index + 1;
  
  return L.divIcon({
    html: `<div style="
      background: ${color};
      color: white;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 14px;
      border: 3px solid white;
      box-shadow: 0 0 20px ${color};
      opacity: 1 !important;
      visibility: visible !important;
      z-index: 2500 !important;
    ">${symbol}</div>`,
    className: 'route-marker',
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });
};

// Map component for handling vehicle movement - CRITICAL FIXES
const VehicleController = ({ vehiclePosition, isAnimating }) => {
  const map = useMap();
  const vehicleMarkerRef = useRef(null);

  useEffect(() => {
    console.log('🚛 VehicleController: Position update:', vehiclePosition, 'Animating:', isAnimating);
    
    if (vehiclePosition && map && Array.isArray(vehiclePosition) && vehiclePosition.length === 2) {
      const [lat, lng] = vehiclePosition;
      
      // Validate coordinates
      if (isNaN(lat) || isNaN(lng)) {
        console.error('❌ Invalid vehicle coordinates:', vehiclePosition);
        return;
      }

      if (!vehicleMarkerRef.current) {
        console.log('🚛 Creating new vehicle marker at:', [lat, lng]);
        
        // Create initial vehicle marker with MAXIMUM visibility
        const vehicleIcon = createVehicleIcon();
        vehicleMarkerRef.current = L.marker([lat, lng], {
          icon: vehicleIcon,
          zIndexOffset: 9999,
          opacity: 1,
          interactive: false, // Prevent interference
          keyboard: false,
          title: 'Delivery Vehicle'
        }).addTo(map);

        // FORCE visibility after creation
        setTimeout(() => {
          const element = vehicleMarkerRef.current?.getElement();
          if (element) {
            element.style.opacity = '1';
            element.style.visibility = 'visible';
            element.style.display = 'block';
            element.style.zIndex = '9999';
            console.log('✅ Vehicle marker forced visible');
          }
        }, 100);

        // Add popup
        vehicleMarkerRef.current.bindPopup(`
          <div style="color: #333; text-align: center; font-weight: bold;">
            <div style="color: #00F260; font-size: 16px; margin-bottom: 5px;">🚛 DELIVERY VEHICLE</div>
            <div style="font-size: 12px;">Following optimized route</div>
          </div>
        `);

        console.log('✅ Vehicle marker created successfully');
      } else {
        // Update existing vehicle position
        console.log('🚛 Updating vehicle position to:', [lat, lng]);
        vehicleMarkerRef.current.setLatLng([lat, lng]);
        
        // Ensure visibility is maintained
        const element = vehicleMarkerRef.current?.getElement();
        if (element) {
          element.style.opacity = '1';
          element.style.visibility = 'visible';
          element.style.display = 'block';
          element.style.zIndex = '9999';
        }
      }

      // Center map on vehicle if animating with smooth animation
      if (isAnimating) {
        map.setView([lat, lng], map.getZoom(), {
          animate: true,
          duration: 0.5
        });
      }
    }

    // Cleanup function
    return () => {
      if (vehicleMarkerRef.current && map && !isAnimating) {
        console.log('🗑️ Cleaning up vehicle marker');
        try {
          map.removeLayer(vehicleMarkerRef.current);
          vehicleMarkerRef.current = null;
        } catch (error) {
          console.warn('Warning cleaning up vehicle marker:', error);
        }
      }
    };
  }, [vehiclePosition, map, isAnimating]);

  // Force cleanup on unmount
  useEffect(() => {
    return () => {
      if (vehicleMarkerRef.current && map) {
        try {
          map.removeLayer(vehicleMarkerRef.current);
          vehicleMarkerRef.current = null;
        } catch (error) {
          console.warn('Warning cleaning up on unmount:', error);
        }
      }
    };
  }, [map]);

  return null;
};

// Main MapView component - ENHANCED FOR VEHICLE VISIBILITY
const MapView = ({ 
  locations = [], 
  vehiclePosition = null, 
  isAnimating = false,
  onRouteCalculated = null 
}) => {
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const mapRef = useRef(null);

  // Debug logging
  useEffect(() => {
    console.log('🗺️ MapView props:', {
      locations: locations.length,
      vehiclePosition,
      isAnimating
    });
  }, [locations, vehiclePosition, isAnimating]);

  // Calculate and fetch route when locations change
  useEffect(() => {
    if (locations.length >= 2) {
      fetchRoute(locations);
    } else {
      setRouteCoordinates([]);
    }
  }, [locations]);

  const fetchRoute = async (locs) => {
    if (locs.length < 2) return;

    setIsLoadingRoute(true);
    try {
      console.log('🗺️ Fetching route for', locs.length, 'locations...');
      
      // Create coordinate string for OSRM API
      const coordinateString = locs
        .map(loc => `${loc.lng},${loc.lat}`)
        .join(';');

      // Fetch route from OSRM (free routing service)
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${coordinateString}?overview=full&geometries=geojson&steps=true`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch route');
      }

      const data = await response.json();
      
      if (data.routes && data.routes[0]) {
        const route = data.routes[0];
        // Convert coordinates from [lng, lat] to [lat, lng] for Leaflet
        const coordinates = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
        
        setRouteCoordinates(coordinates);
        
        // Calculate route details
        const routeDetails = {
          coordinates: coordinates,
          totalDistance: `${(route.distance / 1000).toFixed(1)} km`,
          totalTime: `${Math.round(route.duration / 60)} minutes`,
          waypoints: locs,
          fullRoute: route
        };

        console.log('✅ Route calculated:', routeDetails);
        
        // Notify parent component
        if (onRouteCalculated) {
          onRouteCalculated(routeDetails);
        }
      }
    } catch (error) {
      console.error('❌ Error fetching route:', error);
      
      // Fallback: create direct lines between points
      const fallbackCoords = [];
      for (let i = 0; i < locs.length - 1; i++) {
        // Add intermediate points for smoother animation
        const startLat = locs[i].lat;
        const startLng = locs[i].lng;
        const endLat = locs[i + 1].lat;
        const endLng = locs[i + 1].lng;
        
        // Create multiple points between locations for smooth vehicle animation
        const steps = 20;
        for (let j = 0; j <= steps; j++) {
          const ratio = j / steps;
          const lat = startLat + (endLat - startLat) * ratio;
          const lng = startLng + (endLng - startLng) * ratio;
          fallbackCoords.push([lat, lng]);
        }
      }
      
      setRouteCoordinates(fallbackCoords);
      
      // Notify with fallback data
      if (onRouteCalculated) {
        onRouteCalculated({
          coordinates: fallbackCoords,
          totalDistance: calculateFallbackDistance(locs),
          totalTime: calculateFallbackTime(locs),
          waypoints: locs
        });
      }
    } finally {
      setIsLoadingRoute(false);
    }
  };

  const calculateFallbackDistance = (locs) => {
    let total = 0;
    for (let i = 0; i < locs.length - 1; i++) {
      const distance = calculateDistance(
        locs[i].lat, locs[i].lng,
        locs[i + 1].lat, locs[i + 1].lng
      );
      total += distance;
    }
    return `${total.toFixed(1)} km`;
  };

  const calculateFallbackTime = (locs) => {
    const distance = parseFloat(calculateFallbackDistance(locs));
    const time = (distance / 50) * 60; // 50 km/h average
    return `${Math.round(time)} minutes`;
  };

  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Calculate map bounds
  const getMapBounds = () => {
    if (locations.length === 0) return null;
    
    const lats = locations.map(loc => loc.lat);
    const lngs = locations.map(loc => loc.lng);
    
    return [
      [Math.min(...lats) - 0.01, Math.min(...lngs) - 0.01],
      [Math.max(...lats) + 0.01, Math.max(...lngs) + 0.01]
    ];
  };

  const bounds = getMapBounds();
  const center = locations.length > 0 
    ? [locations[0].lat, locations[0].lng]
    : [20.5937, 78.9629]; // Default to India center

  return (
    <div className="map-view-container" style={{ height: '100%', width: '100%', position: 'relative' }}>
      {isLoadingRoute && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          background: 'rgba(0, 242, 96, 0.9)',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '20px',
          zIndex: 1000,
          fontSize: '14px',
          fontWeight: 'bold'
        }}>
          🗺️ Calculating Route...
        </div>
      )}
      
      <MapContainer
        center={center}
        zoom={bounds ? undefined : 5}
        bounds={bounds}
        boundsOptions={{ padding: [20, 20] }}
        style={{ height: '100%', width: '100%' }}
        className="neon-delivery-map"
        ref={mapRef}
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Route Polyline - ENHANCED VISIBILITY */}
        {routeCoordinates.length > 0 && (
          <Polyline
            positions={routeCoordinates}
            color="#00F260"
            weight={5}
            opacity={1}
            smoothFactor={1}
            className="route-polyline neon-route-line"
            pathOptions={{
              color: "#00F260",
              weight: 5,
              opacity: 1
            }}
          />
        )}
        
        {/* Location Markers - ENHANCED */}
        {locations.map((location, index) => (
          <Marker
            key={`location-${index}-${location.name}`}
            position={[location.lat, location.lng]}
            icon={createRouteMarkerIcon(
              index, 
              index === 0, 
              index === locations.length - 1
            )}
            zIndexOffset={2500}
          >
            <Popup>
              <div style={{ textAlign: 'center' }}>
                <strong>{location.name || `Location ${index + 1}`}</strong>
                {location.address && (
                  <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                    {location.address}
                  </div>
                )}
                <div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                  {index === 0 ? 'Start Point' : index === locations.length - 1 ? 'End Point' : `Stop ${index}`}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
        
        {/* CRITICAL: Vehicle Controller - ENHANCED WITH DEBUGGING */}
        <VehicleController 
          vehiclePosition={vehiclePosition}
          isAnimating={isAnimating}
        />
      </MapContainer>
    </div>
  );
};

export default MapView;