import React, { useState } from 'react';
import { motion } from 'framer-motion';

const ComparisonView = ({ 
  classicalData = {
    distance: '14.2 km',
    time: '32 minutes',
    computationTime: '150ms'
  },
  quantumData = {
    distance: '12.4 km',
    time: '28 minutes',
    computationTime: '2.3s'
  },
  onBack 
}) => {
  const [selectedMethod, setSelectedMethod] = useState('quantum');

  const methodDetails = {
    classical: {
      name: 'Classical Route Planning',
      description: 'Traditional optimization using conventional algorithms',
      color: '#ef4444',
      gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      icon: '🖥️',
      results: {
        distance: classicalData.distance,
        time: classicalData.time,
        computationTime: classicalData.computationTime,
        fuelCost: '₹285',
        co2Emissions: '12.8 kg',
        routeEfficiency: '78%'
      },
      features: [
        'Fast computation for small routes',
        'Reliable and well-tested',
        'Lower computational requirements',
        'Standard industry approach'
      ],
      algorithm: 'Nearest Neighbor Heuristic + 2-opt improvements'
    },
    quantum: {
      name: 'Quantum Route Optimization',
      description: 'Advanced optimization using quantum computing principles',
      color: '#3b82f6',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
      icon: '⚛️',
      results: {
        distance: quantumData.distance,
        time: quantumData.time,
        computationTime: quantumData.computationTime,
        fuelCost: '₹248',
        co2Emissions: '10.9 kg',
        routeEfficiency: '95%'
      },
      features: [
        'Global optimization guaranteed',
        'Handles complex constraints',
        'Superior route quality',
        'Future-proof technology'
      ],
      algorithm: 'Quantum Annealing with Variable Neighborhood Search'
    }
  };

  const currentMethod = methodDetails[selectedMethod];

  return (
    <div className="comparison-page">
      {/* Header */}
      <motion.div 
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button onClick={onBack} className="back-button stylish-button">
          ← Back to Route
        </button>
        <div className="header-content">
          <h1>Route Optimization Analysis</h1>
          <p>Compare different optimization methods for your route</p>
        </div>
        <div className="quantum-badge">
          <span>⚛️ Quantum vs Classical</span>
        </div>
      </motion.div>

      {/* Method Selector */}
      <motion.div 
        className="method-selector"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="selector-buttons-horizontal">
          <button
            onClick={() => setSelectedMethod('classical')}
            className={`method-btn stylish-button ${selectedMethod === 'classical' ? 'active' : ''}`}
            style={selectedMethod === 'classical' ? { background: methodDetails.classical.gradient } : {}}
          >
            <span className="method-icon">🖥️</span>
            <span>Classical Method</span>
          </button>
          <button
            onClick={() => setSelectedMethod('quantum')}
            className={`method-btn stylish-button ${selectedMethod === 'quantum' ? 'active' : ''}`}
            style={selectedMethod === 'quantum' ? { background: methodDetails.quantum.gradient } : {}}
          >
            <span className="method-icon">⚛️</span>
            <span>Quantum Method</span>
          </button>
        </div>
      </motion.div>

      {/* Method Results Display */}
      <motion.div 
        className="method-results"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        key={selectedMethod}
      >
        <div className="method-header" style={{ background: currentMethod.gradient }}>
          <div className="method-icon-large">{currentMethod.icon}</div>
          <div className="method-info">
            <h2>{currentMethod.name}</h2>
            <p>{currentMethod.description}</p>
          </div>
        </div>

        <div className="results-grid">
          <div className="result-card">
            <div className="result-icon">🛣️</div>
            <div className="result-content">
              <div className="result-value" style={{ color: currentMethod.color }}>
                {currentMethod.results.distance}
              </div>
              <div className="result-label">Total Distance</div>
            </div>
          </div>

          <div className="result-card">
            <div className="result-icon">⏱️</div>
            <div className="result-content">
              <div className="result-value" style={{ color: currentMethod.color }}>
                {currentMethod.results.time}
              </div>
              <div className="result-label">Travel Time</div>
            </div>
          </div>

          <div className="result-card">
            <div className="result-icon">💻</div>
            <div className="result-content">
              <div className="result-value" style={{ color: currentMethod.color }}>
                {currentMethod.results.computationTime}
              </div>
              <div className="result-label">Computation Time</div>
            </div>
          </div>

          <div className="result-card">
            <div className="result-icon">⛽</div>
            <div className="result-content">
              <div className="result-value" style={{ color: currentMethod.color }}>
                {currentMethod.results.fuelCost}
              </div>
              <div className="result-label">Estimated Fuel Cost</div>
            </div>
          </div>

          <div className="result-card">
            <div className="result-icon">🌱</div>
            <div className="result-content">
              <div className="result-value" style={{ color: currentMethod.color }}>
                {currentMethod.results.co2Emissions}
              </div>
              <div className="result-label">CO₂ Emissions</div>
            </div>
          </div>

          <div className="result-card">
            <div className="result-icon">⚡</div>
            <div className="result-content">
              <div className="result-value" style={{ color: currentMethod.color }}>
                {currentMethod.results.routeEfficiency}
              </div>
              <div className="result-label">Route Efficiency</div>
            </div>
          </div>
        </div>

        <div className="method-details">
          <div className="algorithm-info">
            <h3>Algorithm Used</h3>
            <div className="algorithm-name">{currentMethod.algorithm}</div>
          </div>

          <div className="features-list">
            <h3>Key Features</h3>
            <div className="features-grid">
              {currentMethod.features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="feature-item"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  <div className="feature-check">✓</div>
                  <div className="feature-text">{feature}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Performance Indicator */}
        <div className="performance-indicator">
          <h3>Overall Performance</h3>
          <div className="performance-bar-container">
            <div className="performance-bar">
              <div 
                className="performance-fill"
                style={{ 
                  width: currentMethod.results.routeEfficiency,
                  background: currentMethod.gradient
                }}
              />
            </div>
            <div className="performance-label" style={{ color: currentMethod.color }}>
              {currentMethod.results.routeEfficiency} Efficiency Score
            </div>
          </div>
        </div>
      </motion.div>

      {/* Switch Between Methods Hint */}
      <motion.div 
        className="switch-hint"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <p>👆 Click the buttons above to see results for {selectedMethod === 'quantum' ? 'Classical' : 'Quantum'} method</p>
      </motion.div>

      {/* Bottom Summary */}
      <motion.div 
        className="bottom-summary"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7 }}
      >
        <div className="summary-card-large">
          <h3>Why {currentMethod.name}?</h3>
          <p>
            {selectedMethod === 'quantum' 
              ? 'Quantum optimization provides superior route quality by exploring multiple solutions simultaneously, resulting in shorter distances, reduced travel time, and lower environmental impact.'
              : 'Classical optimization offers reliable performance with fast computation times, making it suitable for simple routing needs where computation speed is prioritized over route optimality.'
            }
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ComparisonView;