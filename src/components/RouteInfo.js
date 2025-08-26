import React from 'react';
import { motion } from 'framer-motion';

const RouteInfo = ({ 
  totalDistance = '0 km',
  totalTime = '0 minutes',
  optimizationSavings = '0%',
  locations = [],
  className = ''
}) => {
  const calculateEfficiency = () => {
    const savings = parseFloat(optimizationSavings);
    if (savings > 20) return { level: 'excellent', color: '#10b981' };
    if (savings > 10) return { level: 'good', color: '#3b82f6' };
    if (savings > 5) return { level: 'fair', color: '#f59e0b' };
    return { level: 'minimal', color: '#ef4444' };
  };

  const efficiency = calculateEfficiency();

  return (
    <motion.div 
      className={`route-info ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="route-info-header">
        <h3>Route Summary</h3>
        <div className="route-status">
          <span className="status-indicator optimized">✓ Quantum Optimized</span>
        </div>
      </div>

      <div className="route-metrics">
        <div className="metric-card">
          <div className="metric-icon">🛣️</div>
          <div className="metric-content">
            <div className="metric-value">{totalDistance}</div>
            <div className="metric-label">Total Distance</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">⏱️</div>
          <div className="metric-content">
            <div className="metric-value">{totalTime}</div>
            <div className="metric-label">Estimated Time</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">⚡</div>
          <div className="metric-content">
            <div className="metric-value" style={{ color: efficiency.color }}>
              {optimizationSavings}
            </div>
            <div className="metric-label">Distance Saved</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">📍</div>
          <div className="metric-content">
            <div className="metric-value">{locations.length}</div>
            <div className="metric-label">Total Stops</div>
          </div>
        </div>
      </div>

      <div className="efficiency-indicator">
        <div className="efficiency-header">
          <span>Optimization Quality</span>
          <span className="efficiency-level" style={{ color: efficiency.color }}>
            {efficiency.level.toUpperCase()}
          </span>
        </div>
        <div className="efficiency-bar">
          <div 
            className="efficiency-fill"
            style={{ 
              width: `${Math.min(parseFloat(optimizationSavings) * 4, 100)}%`,
              backgroundColor: efficiency.color
            }}
          />
        </div>
      </div>

      {locations.length > 0 && (
        <div className="route-stops">
          <h4>Optimized Route Sequence</h4>
          <div className="stops-list">
            {locations.map((location, index) => (
              <motion.div 
                key={location.id || index}
                className="stop-item"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="stop-number">{index + 1}</div>
                <div className="stop-info">
                  <div className="stop-name">{location.name}</div>
                  {location.address && (
                    <div className="stop-address">{location.address}</div>
                  )}
                </div>
                <div className="stop-icon">
                  {index === 0 ? '🚩' : index === locations.length - 1 ? '🏁' : '📍'}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="quantum-info">
        <div className="quantum-badge">
          <span className="quantum-icon">⚛️</span>
          <div className="quantum-text">
            <div className="quantum-title">Quantum Optimized</div>
            <div className="quantum-description">
              This route was calculated using quantum annealing algorithms for superior optimization
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default RouteInfo;