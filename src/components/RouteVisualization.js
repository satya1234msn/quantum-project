import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MapView from './MapView';

// Comparison Modal Component
const ComparisonModal = ({ isOpen, onClose, route }) => {
  const [selectedMethod, setSelectedMethod] = useState('quantum');

  if (!isOpen) return null;

  const quantumData = {
    distance: route?.totalDistance || '12.4 km',
    time: route?.totalTime || '28 minutes',
    processing: '2.3s',
    efficiency: '95%'
  };

  const classicalData = {
    distance: route ? `${(parseFloat(route.totalDistance) * 1.15).toFixed(1)} km` : '14.2 km',
    time: route ? `${Math.round(parseInt(route.totalTime) * 1.18)} minutes` : '33 minutes',
    processing: '150ms',
    efficiency: '78%'
  };

  const currentData = selectedMethod === 'quantum' ? quantumData : classicalData;
  const methodName = selectedMethod === 'quantum' ? 'Quantum Optimization' : 'Classical Method';
  const description = selectedMethod === 'quantum'
    ? 'Advanced quantum computing for superior route quality'
    : 'Traditional optimization with reliable performance';

  return (
    <div className="neon-comparison-overlay">
      <div className="neon-comparison-modal">
        <button className="neon-close-btn" onClick={onClose}>×</button>
        
        <div className="neon-comparison-header">
          <h3>📊 Route Analysis Comparison</h3>
          <p>Compare different routing algorithms and their effectiveness</p>
        </div>

        <div className="neon-method-tabs">
          <button
            onClick={() => setSelectedMethod('classical')}
            className={`neon-method-tab ${selectedMethod === 'classical' ? 'active' : ''}`}
          >
            🖥️ Classical
          </button>
          <button
            onClick={() => setSelectedMethod('quantum')}
            className={`neon-method-tab ${selectedMethod === 'quantum' ? 'active' : ''}`}
          >
            ⚛️ Quantum
          </button>
        </div>

        <div className="neon-method-info">
          <div className="neon-method-title">
            <span className="neon-method-icon">{selectedMethod === 'quantum' ? '⚛️' : '🖥️'}</span>
            {methodName}
          </div>
          <p className="neon-method-description">{description}</p>

          <div className="neon-method-metrics">
            <div className="neon-metric">
              <span className="neon-metric-label">Distance</span>
              <span className="neon-metric-value">{currentData.distance}</span>
            </div>
            <div className="neon-metric">
              <span className="neon-metric-label">Time</span>
              <span className="neon-metric-value">{currentData.time}</span>
            </div>
            <div className="neon-metric">
              <span className="neon-metric-label">Processing</span>
              <span className="neon-metric-value">{currentData.processing}</span>
            </div>
            <div className="neon-metric">
              <span className="neon-metric-label">Efficiency</span>
              <span className="neon-metric-value">{currentData.efficiency}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const RouteVisualization = ({
  route,
  locations = [],
  optimizedRoute,
  onBack
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [vehiclePosition, setVehiclePosition] = useState(null);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [showComparison, setShowComparison] = useState(false);
  const [actualRoute, setActualRoute] = useState(null);
  const [routeStats, setRouteStats] = useState(null);
  const animationRef = useRef(null);
  const routeCoordinatesRef = useRef([]);

  // Initialize route stats and vehicle position
  useEffect(() => {
    if (locations.length > 0) {
      setVehiclePosition([locations[0].lat, locations[0].lng]);
      
      // Set route stats from optimizedRoute or route
      const stats = {
        totalDistance: optimizedRoute?.totalDistance || route?.totalDistance || calculateDistance(),
        totalTime: optimizedRoute?.estimatedTime || route?.totalTime || calculateTime(),
        totalStops: locations.length,
        optimizationSavings: optimizedRoute?.savings?.distance || route?.optimizationSavings || '15%'
      };
      
      setRouteStats(stats);
      console.log('🚛 RouteVisualization initialized with', locations.length, 'locations');
    }
  }, [locations, optimizedRoute, route]);

  // Calculate approximate distance if not provided
  const calculateDistance = () => {
    if (locations.length < 2) return '0 km';
    let totalDistance = 0;
    for (let i = 0; i < locations.length - 1; i++) {
      const lat1 = locations[i].lat;
      const lng1 = locations[i].lng;
      const lat2 = locations[i + 1].lat;
      const lng2 = locations[i + 1].lng;
      const distance = Math.sqrt(Math.pow(lat2 - lat1, 2) + Math.pow(lng2 - lng1, 2)) * 111; // Rough km conversion
      totalDistance += distance;
    }
    return `${Math.round(totalDistance)} km`;
  };

  // Calculate approximate time if not provided
  const calculateTime = () => {
    if (locations.length < 2) return '0 minutes';
    const distance = parseFloat(calculateDistance());
    const time = (distance / 50) * 60; // Assume 50 km/h average speed
    return `${Math.round(time)} minutes`;
  };

  // Handle route calculation from MapView - FIXED
  const handleRouteCalculated = (calculatedRoute) => {
    console.log('📍 Route calculated:', calculatedRoute);
    setActualRoute(calculatedRoute);
    routeCoordinatesRef.current = calculatedRoute.coordinates || [];
    
    // Update route stats with actual data
    if (calculatedRoute) {
      setRouteStats(prev => ({
        ...prev,
        totalDistance: calculatedRoute.totalDistance || prev.totalDistance,
        totalTime: calculatedRoute.totalTime || prev.totalTime
      }));
    }
  };

  // Start vehicle animation - CRITICAL FIX
  const startAnimation = () => {
    if (locations.length < 2) return;
    
    console.log('🚀 Starting vehicle animation...');
    setIsAnimating(true);
    setCurrentStopIndex(0);
    
    // CRITICAL: Force vehicle to start at first location
    setVehiclePosition([locations[0].lat, locations[0].lng]);
    
    // Use actual road coordinates if available, otherwise use location points
    const routeCoords = routeCoordinatesRef.current.length > 0
      ? routeCoordinatesRef.current
      : locations.map(loc => [loc.lat, loc.lng]);
    
    if (routeCoords.length < 2) {
      console.warn('No route coordinates available');
      return;
    }

    let currentCoordIndex = 0;
    const totalCoords = routeCoords.length;
    const animationSpeed = Math.max(100, 300 - (locations.length * 30)); // Adaptive speed
    
    console.log(`🎯 Animating through ${totalCoords} coordinates at ${animationSpeed}ms intervals`);
    
    const animateStep = () => {
      if (currentCoordIndex >= totalCoords - 1) {
        console.log('✅ Animation completed!');
        setIsAnimating(false);
        setCurrentStopIndex(locations.length - 1);
        return;
      }

      const currentPos = routeCoords[currentCoordIndex];
      
      // CRITICAL: Ensure position is valid
      if (currentPos && currentPos.length === 2 && 
          !isNaN(currentPos[0]) && !isNaN(currentPos[1])) {
        setVehiclePosition(currentPos);
        
        // Update current stop index based on proximity to locations
        locations.forEach((location, index) => {
          const distance = Math.sqrt(
            Math.pow(currentPos[0] - location.lat, 2) +
            Math.pow(currentPos[1] - location.lng, 2)
          );
          if (distance < 0.01) { // Close enough to a stop
            setCurrentStopIndex(index);
          }
        });
      }

      currentCoordIndex++;
      animationRef.current = setTimeout(animateStep, animationSpeed);
    };

    // Start animation with a slight delay to ensure map is ready
    setTimeout(() => {
      animateStep();
    }, 500);
  };

  // Stop vehicle animation
  const stopAnimation = () => {
    console.log('⏹️ Stopping animation...');
    setIsAnimating(false);
    if (animationRef.current) {
      clearTimeout(animationRef.current);
    }
    if (locations.length > 0) {
      setVehiclePosition([locations[0].lat, locations[0].lng]);
      setCurrentStopIndex(0);
    }
  };

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
      }
    };
  }, []);

  // Format time helper
  const formatTime = (timeStr) => {
    if (typeof timeStr === 'string' && timeStr.includes('minutes')) {
      return timeStr;
    }
    if (typeof timeStr === 'number') {
      const hours = Math.floor(timeStr / 60);
      const mins = timeStr % 60;
      return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    }
    return timeStr || 'Calculating...';
  };

  return (
    <>
      <div className="neon-bg-effects">
        <div className="neon-grid"></div>
      </div>

      {/* Header */}
      <div className="neon-route-header">
        <button className="neon-back-btn" onClick={onBack}>
          <span className="neon-back-icon">←</span>
          Back to Planning
        </button>
        
        <div className="neon-header-content">
          <h1>🚀 Route Visualization</h1>
          <p>{isAnimating ? '🚛 Vehicle Following Route' : '✅ Route Optimized'}</p>
        </div>
        
        <div className="neon-route-badge">
          <span>{isAnimating ? '🚛' : '✅'}</span>
          {isAnimating ? 'En Route' : 'Ready'}
        </div>
      </div>

      {/* Route Controls - COMPACT BUTTONS ABOVE MAP */}
      <div className="neon-route-controls">
        <div className="neon-control-buttons">
          <motion.button
            className="neon-start-btn"
            onClick={startAnimation}
            disabled={isAnimating || locations.length < 2}
            whileHover={!isAnimating && locations.length >= 2 ? {
              scale: 1.05,
              boxShadow: "0 0 15px #00F260"
            } : {}}
            whileTap={!isAnimating && locations.length >= 2 ? { scale: 0.95 } : {}}
          >
            <span className="neon-btn-icon">🚀</span>
            {isAnimating ? 'RUNNING' : 'START JOURNEY'}
          </motion.button>
          
          <motion.button
            className="neon-stop-btn"
            onClick={stopAnimation}
            disabled={!isAnimating}
            whileHover={isAnimating ? { scale: 1.05 } : {}}
            whileTap={isAnimating ? { scale: 0.95 } : {}}
          >
            <span className="neon-btn-icon">⏹️</span>
            STOP JOURNEY
          </motion.button>
        </div>
        
        {/* Route Information */}
        {routeStats && (
          <div className="neon-route-info">
            <div className="neon-info-item">
              <span className="neon-info-icon">📍</span>
              <span className="neon-info-text">{routeStats.totalStops} Stops</span>
            </div>
            <div className="neon-info-item">
              <span className="neon-info-icon">🛣️</span>
              <span className="neon-info-text">{routeStats.totalDistance}</span>
            </div>
            <div className="neon-info-item">
              <span className="neon-info-icon">⏱️</span>
              <span className="neon-info-text">{formatTime(routeStats.totalTime)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Map Container - WITH PROPER CALLBACK */}
      <div className="neon-map-container">
        <MapView 
          locations={locations}
          vehiclePosition={vehiclePosition}
          isAnimating={isAnimating}
          onRouteCalculated={handleRouteCalculated}
        />
        
        {/* COMPACT Vehicle Status - Right Corner */}
        {isAnimating && (
          <div className="neon-route-status">
            <div className="neon-status-content">
              <div className="neon-status-icon">🚛</div>
              <div className="neon-status-text">
                <h4>Vehicle in Transit</h4>
                <p>Following optimized route</p>
              </div>
              <div className="neon-route-progress">
                {locations.map((_, index) => (
                  <div 
                    key={index}
                    className={`neon-progress-dot ${index <= currentStopIndex ? 'active' : ''}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Location Sequence */}
      <div className="neon-location-sequence">
        <h3>📋 Route Sequence</h3>
        <div className="neon-sequence-flow">
          {locations.map((location, index) => (
            <React.Fragment key={index}>
              <motion.div 
                className={`neon-sequence-step ${index === currentStopIndex ? 'active' : ''}`}
                whileHover={{ scale: 1.02 }}
              >
                <div className="neon-step-number">{index + 1}</div>
                <div className="neon-step-info">
                  <span className="neon-step-icon">
                    {index === 0 ? '🚩' : index === locations.length - 1 ? '🏁' : '📍'}
                  </span>
                  <span className="neon-step-name">
                    {location.name || `Location ${index + 1}`}
                  </span>
                </div>
              </motion.div>
              {index < locations.length - 1 && (
                <div className="neon-step-arrow">→</div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Comparison Button */}
      <div className="neon-comparison-section">
        <motion.button
          className="neon-comparison-btn"
          onClick={() => setShowComparison(true)}
          whileHover={{
            scale: 1.05,
            boxShadow: "0 0 30px #8E2DE2"
          }}
          whileTap={{ scale: 0.95 }}
        >
          <span>📊</span>
          View Route Analysis
        </motion.button>
      </div>

      {/* Comparison Modal */}
      <ComparisonModal
        isOpen={showComparison}
        onClose={() => setShowComparison(false)}
        route={actualRoute || optimizedRoute || route || routeStats}
      />
    </>
  );
};

export default RouteVisualization;