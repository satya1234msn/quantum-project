import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ModeSelector = ({ isOpen, onSelectMode, onClose }) => {
  if (!isOpen) return null;

  const modalVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.8,
      rotateY: -15,
      filter: "blur(10px)"
    },
    visible: {
      opacity: 1,
      scale: 1,
      rotateY: 0,
      filter: "blur(0px)",
      transition: {
        type: 'spring',
        damping: 20,
        stiffness: 300,
        staggerChildren: 0.1
      }
    },
    exit: {
      opacity: 0,
      scale: 0.8,
      rotateY: 15,
      filter: "blur(10px)",
      transition: {
        duration: 0.3
      }
    }
  };

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { duration: 0.3 }
    },
    exit: { 
      opacity: 0,
      transition: { duration: 0.2, delay: 0.1 }
    }
  };

  const buttonVariants = {
    initial: { 
      opacity: 0, 
      y: 50,
      rotateX: -15,
      scale: 0.9
    },
    animate: { 
      opacity: 1, 
      y: 0,
      rotateX: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 20
      }
    },
    hover: {
      scale: 1.02,
      y: -8,
      rotateY: [0, -2, 2, 0],
      boxShadow: [
        "0 10px 30px rgba(0,0,0,0.1)",
        "0 20px 60px rgba(0,0,0,0.2)",
        "0 30px 90px rgba(0,0,0,0.3)"
      ],
      transition: { 
        type: 'spring', 
        stiffness: 400, 
        damping: 15,
        boxShadow: {
          duration: 0.5,
          repeat: Infinity,
          repeatType: "reverse"
        }
      }
    },
    tap: { 
      scale: 0.95,
      rotateX: 5
    }
  };

  const iconVariants = {
    initial: { scale: 1, rotate: 0 },
    hover: { 
      scale: 1.2, 
      rotate: [0, -5, 5, 0],
      filter: "drop-shadow(0 0 15px rgba(255,255,255,0.8))",
      transition: {
        duration: 0.3,
        rotate: {
          duration: 0.5,
          repeat: Infinity,
          repeatType: "reverse"
        }
      }
    }
  };

  const featureTagVariants = {
    initial: { opacity: 0, scale: 0.8 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: {
        delay: 0.2,
        duration: 0.3
      }
    },
    hover: {
      scale: 1.05,
      y: -2,
      boxShadow: "0 5px 15px rgba(16, 185, 129, 0.4)",
      transition: { duration: 0.2 }
    }
  };

  return (
    <AnimatePresence>
      <motion.div 
        className="modal-overlay"
        variants={overlayVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <motion.div 
          className="modal-backdrop"
          onClick={onClose}
          animate={{
            background: [
              "rgba(0, 0, 0, 0.5)",
              "rgba(0, 0, 0, 0.6)",
              "rgba(0, 0, 0, 0.5)"
            ]
          }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <motion.div 
          className="modal-content mode-selector-modal"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <motion.button
            className="modal-close-btn"
            onClick={onClose}
            whileHover={{ 
              scale: 1.1, 
              rotate: 180,
              backgroundColor: "rgba(239, 68, 68, 0.1)"
            }}
            whileTap={{ scale: 0.9 }}
          >
            ✕
          </motion.button>

          <motion.div 
            className="modal-header"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <motion.h2
              animate={{
                background: [
                  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                ]
              }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              Choose Your Route Type
            </motion.h2>
            <motion.p 
              className="modal-subtitle"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              Select the optimization mode that best fits your needs
            </motion.p>
          </motion.div>

          <motion.div 
            className="mode-options-horizontal"
            initial="initial"
            animate="animate"
          >
            <motion.div
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              onClick={() => onSelectMode('single')}
              className="mode-button-horizontal neon-route-card single-city"
            >
              {/* Animated background gradient */}
              <motion.div
                className="mode-card-background"
                animate={{
                  background: [
                    "linear-gradient(135deg, rgba(188, 19, 254, 0.1) 0%, rgba(102, 126, 234, 0.1) 100%)",
                    "linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(188, 19, 254, 0.1) 100%)",
                    "linear-gradient(135deg, rgba(188, 19, 254, 0.1) 0%, rgba(102, 126, 234, 0.1) 100%)"
                  ]
                }}
                transition={{ duration: 5, repeat: Infinity }}
              />

              <motion.div 
                className="mode-icon"
                variants={iconVariants}
              >
                🏙️
              </motion.div>

              <div className="mode-content">
                <motion.h3
                  animate={{ color: ["#1f2937", "#667eea", "#1f2937"] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  Inside 1 City
                </motion.h3>
                <p>Optimize routes within a single city for local deliveries and services</p>

                <motion.div 
                  className="mode-features"
                  initial="initial"
                  animate="animate"
                >
                  {["Local optimization", "Traffic-aware", "Same-day delivery"].map((feature, index) => (
                    <motion.span
                      key={feature}
                      className="feature-tag"
                      variants={featureTagVariants}
                      whileHover="hover"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      ✓ {feature}
                    </motion.span>
                  ))}
                </motion.div>
              </div>

              {/* Hover glow effect */}
              <motion.div
                className="card-glow-effect"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
            </motion.div>

            <motion.div
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              onClick={() => onSelectMode('multiple')}
              className="mode-button-horizontal neon-route-card multiple-cities"
            >
              {/* Animated background gradient */}
              <motion.div
                className="mode-card-background"
                animate={{
                  background: [
                    "linear-gradient(135deg, rgba(255, 7, 58, 0.1) 0%, rgba(240, 147, 251, 0.1) 100%)",
                    "linear-gradient(135deg, rgba(240, 147, 251, 0.1) 0%, rgba(255, 7, 58, 0.1) 100%)",
                    "linear-gradient(135deg, rgba(255, 7, 58, 0.1) 0%, rgba(240, 147, 251, 0.1) 100%)"
                  ]
                }}
                transition={{ duration: 5, repeat: Infinity }}
              />

              <motion.div 
                className="mode-icon"
                variants={iconVariants}
              >
                🌍
              </motion.div>

              <div className="mode-content">
                <motion.h3
                  animate={{ color: ["#1f2937", "#f093fb", "#1f2937"] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  Multiple Cities
                </motion.h3>
                <p>Optimize routes across multiple cities for long-distance transportation</p>

                <motion.div 
                  className="mode-features"
                  initial="initial"
                  animate="animate"
                >
                  {["Cross-city routing", "Highway optimization", "Multi-day planning"].map((feature, index) => (
                    <motion.span
                      key={feature}
                      className="feature-tag"
                      variants={featureTagVariants}
                      whileHover="hover"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      ✓ {feature}
                    </motion.span>
                  ))}
                </motion.div>
              </div>

              {/* Hover glow effect */}
              <motion.div
                className="card-glow-effect"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
            </motion.div>
          </motion.div>

          <motion.div
            className="quantum-branding"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <motion.div
              animate={{
                background: [
                  "linear-gradient(90deg, #00d4ff, #bc13fe, #39ff14)",
                  "linear-gradient(90deg, #39ff14, #00d4ff, #bc13fe)",
                  "linear-gradient(90deg, #bc13fe, #39ff14, #00d4ff)"
                ]
              }}
              transition={{ duration: 4, repeat: Infinity }}
              style={{
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                fontSize: "1.2rem",
                fontWeight: "700",
                textAlign: "center",
                padding: "1rem"
              }}
            >
              ⚛️ Powered by Quantum Computing
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ModeSelector;