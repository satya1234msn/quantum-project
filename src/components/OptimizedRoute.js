import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import L from 'leaflet';

// FIXED: Vehicle icon creation function - now defined locally
const createVehicleIcon = () => {
  return L.divIcon({
    html: `<div style="
      font-size: 28px; 
      color: #00F260; 
      text-shadow: 0 0 15px #00F260;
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
    ">🚛</div>`,
    className: 'vehicle-marker neon-vehicle-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

// ENHANCED: Route marker with better visibility
const createRouteMarkerIcon = (index, isStart = false, isEnd = false) => {
  const color = isStart ? '#00F260' : isEnd ? '#FF006E' : '#8E2DE2';
  const symbol = isStart ? '🚩' : isEnd ? '🏁' : index + 1;
  
  return L.divIcon({
    html: `<div style="
      background: ${color};
      color: white;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 14px;
      border: 3px solid white;
      box-shadow: 0 0 15px ${color};
      opacity: 1 !important;
      visibility: visible !important;
      z-index: 2500 !important;
    ">${symbol}</div>`,
    className: 'route-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
};

const OptimizedRoute = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const vehicleMarkerRef = useRef(null);
  const routeLineRef = useRef(null);
  const markersRef = useRef([]);
  
  const [routeData, setRouteData] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [routeDetails, setRouteDetails] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (location.state) {
      console.log('🗺️ Route data received:', location.state);
      setRouteData(location.state);
      initializeMap(location.state);
    }
  }, [location.state]);

  const initializeMap = async (data) => {
    if (mapRef.current && !mapInstanceRef.current) {
      console.log('🗺️ Initializing map...');
      
      // Create map with better configuration
      const map = L.map(mapRef.current, {
        zoomControl: true,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        boxZoom: true,
        keyboard: true,
        dragging: true,
        touchZoom: true
      }).setView([20.5937, 78.9629], 5);

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
        zIndex: 1
      }).addTo(map);

      mapInstanceRef.current = map;

      // Process and display optimized route
      await processOptimizedRoute(data, map);
    }
  };

  const processOptimizedRoute = async (data, map) => {
    console.log('⚡ Processing optimized route...');
    const { coordinates } = data;
    
    if (!coordinates || coordinates.length < 2) {
      console.error('❌ Invalid coordinates data');
      return;
    }

    // Optimize route order
    const optimizedCoords = optimizeRoute(coordinates);
    console.log('🎯 Optimized coordinates:', optimizedCoords);

    // Calculate route details
    const details = calculateRouteDetails(optimizedCoords);
    setRouteDetails(details);

    // Display route on map
    await displayRouteOnMap(optimizedCoords, map);

    // CRITICAL: Start vehicle animation with delay and better error handling
    setTimeout(() => {
      console.log('🚛 Starting vehicle animation...');
      startVehicleAnimation(optimizedCoords, map);
    }, 2000);
  };

  const optimizeRoute = (coords) => {
    if (coords.length <= 2) return coords;

    console.log('🧮 Optimizing route with', coords.length, 'locations');
    
    // Simple TSP using nearest neighbor
    const optimized = [coords[0]]; // Start with first location
    const remaining = [...coords.slice(1)];

    while (remaining.length > 0) {
      const current = optimized[optimized.length - 1];
      let nearest = remaining[0];
      let nearestIndex = 0;
      let minDistance = calculateDistance(current.lat, current.lng, nearest.lat, nearest.lng);

      for (let i = 1; i < remaining.length; i++) {
        const distance = calculateDistance(current.lat, current.lng, remaining[i].lat, remaining[i].lng);
        if (distance < minDistance) {
          minDistance = distance;
          nearest = remaining[i];
          nearestIndex = i;
        }
      }

      optimized.push(nearest);
      remaining.splice(nearestIndex, 1);
    }

    return optimized;
  };

  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Radius of Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const calculateRouteDetails = (coords) => {
    const distances = [];
    let totalDistance = 0;

    for (let i = 0; i < coords.length - 1; i++) {
      const dist = calculateDistance(
        coords[i].lat, coords[i].lng,
        coords[i + 1].lat, coords[i + 1].lng
      );
      distances.push({
        from: coords[i].name,
        to: coords[i + 1].name,
        distance: dist
      });
      totalDistance += dist;
    }

    return {
      pointToPoint: distances,
      totalDistance: totalDistance,
      estimatedTime: Math.ceil(totalDistance / 60), // Assuming 60 km/h
      fuelSaving: Math.round(totalDistance * 0.35) // 35% savings
    };
  };

  const displayRouteOnMap = async (coords, map) => {
    console.log('🗺️ Displaying route on map with', coords.length, 'coordinates');
    
    // Clear existing markers
    markersRef.current.forEach(marker => {
      map.removeLayer(marker);
    });
    markersRef.current = [];

    // Add route markers with enhanced visibility
    coords.forEach((coord, index) => {
      const isStart = index === 0;
      const isEnd = index === coords.length - 1;
      
      const marker = L.marker([coord.lat, coord.lng], {
        icon: createRouteMarkerIcon(index, isStart, isEnd),
        zIndexOffset: 2500
      }).addTo(map);

      marker.bindPopup(`
        <div style="color: #333; font-weight: bold; text-align: center;">
          <div style="color: ${isStart ? '#00F260' : isEnd ? '#FF006E' : '#8E2DE2'}; font-size: 16px; margin-bottom: 5px;">
            ${isStart ? '🚩 START' : isEnd ? '🏁 FINISH' : `📍 STOP ${index}`}
          </div>
          <div style="font-size: 14px;">${coord.name}</div>
        </div>
      `);

      markersRef.current.push(marker);
    });

    // Create route line with enhanced visibility
    const routePoints = coords.map(coord => [coord.lat, coord.lng]);
    
    // Remove existing route line
    if (routeLineRef.current) {
      map.removeLayer(routeLineRef.current);
    }

    routeLineRef.current = L.polyline(routePoints, {
      color: '#00F260',
      weight: 6,
      opacity: 1,
      smoothFactor: 1,
      className: 'neon-route-line'
    }).addTo(map);

    // Fit map to show all points
    const group = new L.featureGroup(markersRef.current);
    map.fitBounds(group.getBounds().pad(0.1));
  };

  // ENHANCED: Vehicle animation with better error handling and visibility
  const startVehicleAnimation = (coords, map) => {
    if (!coords || coords.length < 2) {
      console.error('❌ Cannot start animation: insufficient coordinates');
      return;
    }

    console.log('🚛 Creating vehicle marker...');
    
    // Remove existing vehicle if any
    if (vehicleMarkerRef.current) {
      map.removeLayer(vehicleMarkerRef.current);
      vehicleMarkerRef.current = null;
    }

    // Create vehicle icon with maximum visibility
    const vehicleIcon = createVehicleIcon();
    
    // Create vehicle marker at starting position
    const startPos = [coords[0].lat, coords[0].lng];
    const vehicle = L.marker(startPos, { 
      icon: vehicleIcon,
      zIndexOffset: 9999,
      opacity: 1
    }).addTo(map);

    // CRITICAL: Force visibility after creation
    setTimeout(() => {
      const vehicleElement = vehicle.getElement();
      if (vehicleElement) {
        vehicleElement.style.opacity = '1';
        vehicleElement.style.visibility = 'visible';
        vehicleElement.style.display = 'block';
        vehicleElement.style.zIndex = '9999';
        console.log('✅ Vehicle element styled for visibility');
      }
    }, 100);

    vehicleMarkerRef.current = vehicle;

    // Add popup to vehicle
    vehicle.bindPopup(`
      <div style="color: #333; text-align: center; font-weight: bold;">
        <div style="color: #00F260; font-size: 16px; margin-bottom: 5px;">🚛 DELIVERY VEHICLE</div>
        <div style="font-size: 12px;">Following optimized route</div>
      </div>
    `);

    setIsAnimating(true);
    setCurrentStepIndex(0);

    console.log('✅ Vehicle created and animation started');

    // Animate vehicle movement
    animateVehicleAlongRoute(coords, vehicle, 0);
  };

  const animateVehicleAlongRoute = (coords, vehicle, stepIndex) => {
    if (stepIndex >= coords.length - 1) {
      setIsAnimating(false);
      console.log('🏁 Vehicle animation completed');
      
      // Show completion popup
      vehicle.openPopup();
      return;
    }

    const currentPos = coords[stepIndex];
    const nextPos = coords[stepIndex + 1];
    
    console.log(`🚛 Moving vehicle from ${currentPos.name} to ${nextPos.name}`);

    // Calculate steps for smooth animation
    const steps = 50;
    const latStep = (nextPos.lat - currentPos.lat) / steps;
    const lngStep = (nextPos.lng - currentPos.lng) / steps;
    
    let currentStep = 0;

    const animationInterval = setInterval(() => {
      currentStep++;
      
      const newLat = currentPos.lat + (latStep * currentStep);
      const newLng = currentPos.lng + (lngStep * currentStep);
      
      // Update vehicle position
      vehicle.setLatLng([newLat, newLng]);
      
      // CRITICAL: Maintain visibility during animation
      const vehicleElement = vehicle.getElement();
      if (vehicleElement) {
        vehicleElement.style.opacity = '1';
        vehicleElement.style.visibility = 'visible';
        vehicleElement.style.display = 'block';
        vehicleElement.style.zIndex = '9999';
      }

      if (currentStep >= steps) {
        clearInterval(animationInterval);
        setCurrentStepIndex(stepIndex + 1);
        
        // Continue to next segment after a pause
        setTimeout(() => {
          animateVehicleAlongRoute(coords, vehicle, stepIndex + 1);
        }, 1000);
      }
    }, 50); // 50ms interval for smooth animation
  };

  const handleStartJourney = () => {
    if (routeData && mapInstanceRef.current) {
      console.log('🚀 Manually starting journey...');
      const { coordinates } = routeData;
      const optimizedCoords = optimizeRoute(coordinates);
      startVehicleAnimation(optimizedCoords, mapInstanceRef.current);
    }
  };

  const handleStopJourney = () => {
    console.log('🛑 Stopping journey...');
    setIsAnimating(false);
    if (vehicleMarkerRef.current && mapInstanceRef.current) {
      mapInstanceRef.current.removeLayer(vehicleMarkerRef.current);
      vehicleMarkerRef.current = null;
    }
  };

  const handleBackToPlanning = () => {
    navigate('/');
  };

  const handleCompareRoutes = () => {
    // Handle route comparison
    console.log('📊 Opening route comparison...');
  };

  if (!routeData) {
    return (
      <div className="neon-loading-overlay">
        <div className="neon-loading-content">
          <div className="neon-loading-spinner"></div>
          <h3>Loading Route...</h3>
          <p>Preparing your optimized delivery route</p>
        </div>
      </div>
    );
  }

  return (
    <div className="neon-route-page">
      {/* Header */}
      <div className="neon-route-header">
        <button onClick={handleBackToPlanning} className="neon-back-btn">
          <span className="neon-back-icon">←</span>
          Back to Planning
        </button>
        <div className="neon-header-content">
          <h1>🗺️ Route Visualization</h1>
          <p>Quantum-powered pathfinding with dynamic vehicle tracking</p>
        </div>
        <div className="neon-route-badge">
          <span>🚛</span>
          {isAnimating ? 'En Route' : 'Ready'}
        </div>
      </div>

      {/* COMPACT Control Buttons - Above Map */}
      <div className="neon-route-controls">
        <div className="neon-control-buttons">
          <button 
            className="neon-start-btn" 
            onClick={handleStartJourney}
            disabled={isAnimating}
          >
            <span>🚀</span>
            START JOURNEY
          </button>
          <button 
            className="neon-stop-btn" 
            onClick={handleStopJourney}
            disabled={!isAnimating}
          >
            <span>⏹️</span>
            STOP JOURNEY
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div className="neon-map-container">
        <div 
          ref={mapRef} 
          className="neon-delivery-map"
          style={{ 
            height: '600px', 
            width: '100%',
            zIndex: 1,
            position: 'relative'
          }}
        />
        
        {/* SMALL Vehicle Status - Right Corner */}
        {isAnimating && (
          <div className="neon-route-status">
            <div className="neon-status-content">
              <div className="neon-status-icon">🚛</div>
              <div className="neon-status-text">
                <h4>Vehicle in Transit</h4>
                <p>Following optimized route</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Route Info at Bottom */}
      {routeDetails && (
        <div className="neon-route-info">
          <div className="neon-info-item">
            <span className="neon-info-icon">📍</span>
            <span className="neon-info-text">{routeData.coordinates?.length || 0} Stops</span>
          </div>
          <div className="neon-info-item">
            <span className="neon-info-icon">🛣️</span>
            <span className="neon-info-text">{routeDetails.totalDistance.toFixed(1)} km</span>
          </div>
          <div className="neon-info-item">
            <span className="neon-info-icon">⏱️</span>
            <span className="neon-info-text">{routeDetails.estimatedTime} minutes</span>
          </div>
        </div>
      )}

      {/* Location Sequence */}
      {routeData.coordinates && (
        <div className="neon-location-sequence">
          <h3>📍 Delivery Sequence</h3>
          <div className="neon-sequence-flow">
            {routeData.coordinates.map((coord, index) => (
              <React.Fragment key={index}>
                <div className={`neon-sequence-step ${index === currentStepIndex ? 'active' : ''}`}>
                  <div className="neon-step-number">{index + 1}</div>
                  <div className="neon-step-info">
                    <span className="neon-step-icon">📍</span>
                    <span className="neon-step-name">{coord.name}</span>
                  </div>
                </div>
                {index < routeData.coordinates.length - 1 && <div className="neon-step-arrow">→</div>}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Comparison Section */}
      <div className="neon-comparison-section">
        <button className="neon-comparison-btn" onClick={handleCompareRoutes}>
          <span>📊</span>
          Compare Route Methods
        </button>
      </div>
    </div>
  );
};

export default OptimizedRoute;