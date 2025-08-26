import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const RouteTypeSelector = ({ isOpen, onClose, onSelect }) => {
  const [selectedType, setSelectedType] = useState(null);

  const routeTypes = [
    {
      id: 'single-city',
      title: 'Single City Routes',
      icon: '🏙️',
      description: 'Optimize routes within a single city for local deliveries and services',
      features: ['Local optimization', 'Traffic-aware', 'Same-day delivery', 'Urban routing'],
      color: '#00F260'
    },
    {
      id: 'multi-city',
      title: 'Multiple Cities',
      icon: '🌍',
      description: 'Optimize routes across multiple cities for long-distance transportation',
      features: ['Cross-city routing', 'Highway optimization', 'Multi-day planning', 'Long-distance'],
      color: '#8E2DE2'
    }
  ];

  const handleSelect = (routeType) => {
    setSelectedType(routeType.id);
    setTimeout(() => {
      onSelect(routeType.id);
      onClose();
      setSelectedType(null);
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        className="neon-route-modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div 
          className="neon-route-modal-content"
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 50 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="neon-route-modal-header">
            <h2>🚀 Choose Your Route Type</h2>
            <p>Select the optimization mode that best fits your delivery needs</p>
            <button 
              className="neon-route-close-btn"
              onClick={onClose}
            >
              ×
            </button>
          </div>

          <div className="neon-route-options">
            {routeTypes.map((routeType) => (
              <motion.div
                key={routeType.id}
                className={`neon-route-card ${selectedType === routeType.id ? 'selected' : ''}`}
                onClick={() => handleSelect(routeType)}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                style={{ '--accent-color': routeType.color }}
              >
                <div className="neon-route-icon">{routeType.icon}</div>
                <div className="neon-route-content">
                  <h3>{routeType.title}</h3>
                  <p>{routeType.description}</p>
                  <div className="neon-route-features">
                    {routeType.features.map((feature, index) => (
                      <span key={index} className="neon-route-feature-tag">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedType === routeType.id && (
                  <motion.div 
                    className="neon-route-selected-indicator"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    ✓
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>

          <div className="neon-route-modal-footer">
            <p>Choose the route type that matches your delivery requirements</p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default RouteTypeSelector;