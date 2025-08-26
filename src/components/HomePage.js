import React, { useState } from 'react';
import { motion } from 'framer-motion';
import RouteTypeSelector from './RouteTypeSelector';

const HomePage = ({ onPathFindingClick }) => {
  const [showRouteModal, setShowRouteModal] = useState(false);

  const handlePathFindingClick = () => {
    setShowRouteModal(true);
  };

  const handleRouteTypeSelect = (routeType) => {
    console.log('Selected route type:', routeType);
    setShowRouteModal(false);

    // Navigate based on route type
    if (onPathFindingClick) {
      onPathFindingClick(routeType);
    }
  };

  const handleCloseModal = () => {
    setShowRouteModal(false);
  };

  return (
    <>
      <div className="neon-homepage">
        {/* Animated Background */}
        <div className="neon-bg-animation">
          <div className="neon-orb neon-orb-1"></div>
          <div className="neon-orb neon-orb-2"></div>
          <div className="neon-orb neon-orb-3"></div>
        </div>

        <motion.div 
          className="hero-content"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* Small Logo */}
          <motion.div
            className="neon-logo-container"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <img 
              src="https://user-gen-media-assets.s3.amazonaws.com/gpt4o_images/a942e950-a8b8-4488-92e4-280f598d8e24.png"
              alt="Delivery Route Optimizer Logo"
              className="neon-logo-small"
            />
            <div className="neon-logo-glow-small"></div>
          </motion.div>

          <motion.h1 
            className="neon-hero-title"
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            Delivery Route Optimizer
          </motion.h1>

          <motion.p 
            className="neon-hero-subtitle"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Next-generation delivery route optimization powered by quantum computing with neon-enhanced visualization
          </motion.p>

          <motion.div 
            className="neon-hero-features"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <motion.div 
              className="neon-feature-item"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <span className="neon-feature-icon">⚡</span>
              Quantum Speed
            </motion.div>
            <motion.div 
              className="neon-feature-item"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <span className="neon-feature-icon">🎯</span>
              Smart Optimization
            </motion.div>
            <motion.div 
              className="neon-feature-item"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <span className="neon-feature-icon">🚛</span>
              Delivery Routes
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <motion.button
              className="neon-btn-quantum"
              onClick={handlePathFindingClick}
              whileHover={{ 
                scale: 1.05,
                boxShadow: [
                  "0 0 20px #00F260",
                  "0 0 40px #00F260",
                  "0 0 60px #00F260"
                ]
              }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.span
                className="neon-quantum-icon"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                ⚛️
              </motion.span>
              Start Path Finding
            </motion.button>
          </motion.div>

          {/* Tech Badges */}
          <motion.div 
            className="neon-tech-badges"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.0 }}
          >
            <div className="neon-badge">
              <span className="neon-badge-icon">🧠</span>
              AI-Powered
            </div>
            <div className="neon-badge">
              <span className="neon-badge-icon">🎨</span>
              Neon UI
            </div>
            <div className="neon-badge">
              <span className="neon-badge-icon">📊</span>
              Real-time Data
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Route Type Selector Modal */}
      <RouteTypeSelector 
        isOpen={showRouteModal}
        onClose={handleCloseModal}
        onSelect={handleRouteTypeSelect}
      />
    </>
  );
};

export default HomePage;