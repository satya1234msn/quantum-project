import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LocationInput = ({ 
  routeType, 
  onBackToHome, 
  onOptimizeRoute, 
  isOptimizing,
  locations: existingLocations 
}) => {
  const [locations, setLocations] = useState(existingLocations || []);
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Single City specific states
  const [selectedCity, setSelectedCity] = useState('');
  const [citySelectionMode, setCitySelectionMode] = useState(false);
  const [citySuggestions, setCitySuggestions] = useState([]);

  const inputRef = useRef(null);

  // =============================================
  // ROUTE OPTIMIZATION ALGORITHMS - ADDED
  // =============================================

  // Calculate distance between two points using Haversine formula
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  };

  // Create distance matrix for all locations
  const createDistanceMatrix = (locations) => {
    const matrix = [];
    for (let i = 0; i < locations.length; i++) {
      matrix[i] = [];
      for (let j = 0; j < locations.length; j++) {
        if (i === j) {
          matrix[i][j] = 0;
        } else {
          matrix[i][j] = calculateDistance(
            locations[i].lat, locations[i].lng,
            locations[j].lat, locations[j].lng
          );
        }
      }
    }
    return matrix;
  };

  // Solve TSP using Nearest Neighbor Algorithm
  const solveTSP = (distanceMatrix, startIndex = 0) => {
    const n = distanceMatrix.length;
    const visited = new Array(n).fill(false);
    const tour = [startIndex];
    visited[startIndex] = true;
    let totalDistance = 0;

    let currentCity = startIndex;
    
    for (let i = 1; i < n; i++) {
      let nearestCity = -1;
      let minDistance = Infinity;
      
      for (let j = 0; j < n; j++) {
        if (!visited[j] && distanceMatrix[currentCity][j] < minDistance) {
          minDistance = distanceMatrix[currentCity][j];
          nearestCity = j;
        }
      }
      
      if (nearestCity !== -1) {
        tour.push(nearestCity);
        visited[nearestCity] = true;
        totalDistance += minDistance;
        currentCity = nearestCity;
      }
    }

    return { tour, totalDistance };
  };

  // Calculate original route distance (in order)
  const calculateOriginalRouteDistance = (locations, distanceMatrix) => {
    let totalDistance = 0;
    for (let i = 0; i < locations.length - 1; i++) {
      totalDistance += distanceMatrix[i][i + 1];
    }
    return totalDistance;
  };

  // Main optimization function
  const optimizeRoute = (locations) => {
    if (locations.length < 2) return null;
    
    const distanceMatrix = createDistanceMatrix(locations);
    const originalDistance = calculateOriginalRouteDistance(locations, distanceMatrix);
    
    let bestSolution = null;
    let bestDistance = Infinity;

    // Try different starting points to find the best solution
    for (let startIndex = 0; startIndex < locations.length; startIndex++) {
      const solution = solveTSP(distanceMatrix, startIndex);
      
      if (solution.totalDistance < bestDistance) {
        bestDistance = solution.totalDistance;
        bestSolution = {
          tour: solution.tour,
          totalDistance: solution.totalDistance,
          optimizedLocations: solution.tour.map(index => ({
            ...locations[index],
            optimizedOrder: solution.tour.indexOf(index) + 1
          }))
        };
      }
    }

    // Calculate savings
    const distanceSaved = Math.max(0, originalDistance - bestSolution.totalDistance);
    const percentImprovement = originalDistance > 0 ? (distanceSaved / originalDistance) * 100 : 0;
    const timeSaved = (distanceSaved / 60) * 60; // Assuming 60 km/h average speed
    const fuelSaved = distanceSaved / 12; // Assuming 12 km/liter fuel efficiency

    return {
      routeType: routeType,
      selectedCity: selectedCity || null,
      originalLocations: locations,
      optimizedLocations: bestSolution.optimizedLocations,
      totalDistance: Math.round(bestSolution.totalDistance * 100) / 100,
      originalDistance: Math.round(originalDistance * 100) / 100,
      distanceSaved: Math.round(distanceSaved * 100) / 100,
      percentImprovement: Math.round(percentImprovement * 10) / 10,
      timeSaved: Math.round(timeSaved),
      fuelSaved: Math.round(fuelSaved * 100) / 100,
      route: bestSolution.tour,
      optimizedAt: new Date().toISOString()
    };
  };

  // Initialize based on route type
  useEffect(() => {
    console.log('🎯 LocationInput initialized with route type:', routeType);
    
    // Clear all data when route type changes
    setLocations([]);
    setSelectedCity('');
    setCitySelectionMode(routeType === 'single-city');
    setInputValue('');
    setSuggestions([]);
    setCitySuggestions([]);
  }, [routeType]);

  // Handle city search for single city mode
  const handleCitySearch = async (query) => {
    if (!query.trim()) {
      setCitySuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      console.log('🏙️ Searching for cities:', query);
      
      // Search for cities/towns only
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=8&addressdetails=1&countrycodes=IN&featuretype=city`
      );
      const data = await response.json();

      const cityResults = data
        .filter(item => 
          item.address && 
          (item.address.city || item.address.town || item.address.village) &&
          (item.type === 'administrative' || item.class === 'place')
        )
        .map(item => ({
          id: item.place_id,
          name: item.address.city || item.address.town || item.address.village || item.display_name,
          fullName: item.display_name,
          state: item.address.state || '',
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          type: 'city'
        }))
        .filter((city, index, self) => 
          index === self.findIndex(c => c.name.toLowerCase() === city.name.toLowerCase())
        );

      console.log('🏙️ Found cities:', cityResults);
      setCitySuggestions(cityResults);
    } catch (error) {
      console.error('❌ Error searching cities:', error);
      setCitySuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle location search within city or globally
  const handleLocationSearch = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      let searchQuery = query;
      
      // For single city mode, append the selected city to the search
      if (routeType === 'single-city' && selectedCity) {
        searchQuery = `${query}, ${selectedCity}`;
      }

      console.log(`🔍 Searching locations: "${searchQuery}"`);
      
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=6&addressdetails=1&countrycodes=IN`
      );
      const data = await response.json();

      let formattedSuggestions = data.map(item => ({
        id: item.place_id,
        name: item.display_name,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        city: item.address?.city || item.address?.town || item.address?.village || 'Unknown',
        state: item.address?.state || '',
        address: item.display_name,
        type: item.type
      }));

      // Filter for single city mode
      if (routeType === 'single-city' && selectedCity) {
        formattedSuggestions = formattedSuggestions.filter(suggestion => 
          suggestion.city.toLowerCase().includes(selectedCity.toLowerCase()) ||
          suggestion.address.toLowerCase().includes(selectedCity.toLowerCase())
        );
      }

      console.log('📍 Location suggestions:', formattedSuggestions);
      setSuggestions(formattedSuggestions);
    } catch (error) {
      console.error('❌ Error fetching location suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle city selection for single city mode
  const handleCitySelect = (city) => {
    console.log('🏙️ City selected:', city.name);
    setSelectedCity(city.name);
    setCitySelectionMode(false);
    setInputValue('');
    setCitySuggestions([]);
    
    // Focus on location input
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 100);
  };

  // Handle adding a location
  const handleAddLocation = (location) => {
    console.log('📍 Adding location:', location);

    // Check for duplicates
    const isDuplicate = locations.some(loc => 
      Math.abs(loc.lat - location.lat) < 0.001 && 
      Math.abs(loc.lng - location.lng) < 0.001
    );

    if (isDuplicate) {
      alert('This location is already in your route!');
      return;
    }

    // For single city mode, verify the city matches
    if (routeType === 'single-city' && selectedCity) {
      if (!location.city.toLowerCase().includes(selectedCity.toLowerCase()) &&
          !location.address.toLowerCase().includes(selectedCity.toLowerCase())) {
        alert(`This location doesn't appear to be in ${selectedCity}. Please select a location within your chosen city.`);
        return;
      }
    }

    const newLocation = {
      ...location,
      order: locations.length + 1
    };

    const updatedLocations = [...locations, newLocation];
    setLocations(updatedLocations);
    setInputValue('');
    setSuggestions([]);
    
    console.log('✅ Location added. Total locations:', updatedLocations.length);
  };

  // Handle removing a location
  const handleRemoveLocation = (index) => {
    const newLocations = locations.filter((_, i) => i !== index)
      .map((loc, i) => ({ ...loc, order: i + 1 }));
    setLocations(newLocations);
    
    console.log('🗑️ Location removed. Remaining locations:', newLocations.length);
  };

  // Handle changing city (single city mode)
  const handleChangeCity = () => {
    console.log('🔄 Changing city');
    setSelectedCity('');
    setCitySelectionMode(true);
    setLocations([]);
    setInputValue('');
    setSuggestions([]);
  };

  // =============================================
  // UPDATED OPTIMIZE HANDLER WITH NAVIGATION
  // =============================================
  const handleOptimize = async () => {
    if (locations.length < 2) {
      alert(`Please add at least 2 locations for ${routeType === 'single-city' ? 'single city' : 'multiple city'} routing.`);
      return;
    }

    console.log('🚀 Starting route optimization for navigation...');
    console.log('📍 Route Type:', routeType);
    console.log('🏙️ Selected City:', selectedCity);
    console.log('📋 Locations:', locations);

    try {
      // Run the optimization algorithm
      const optimizationResults = optimizeRoute(locations);
      
      if (!optimizationResults) {
        throw new Error('Failed to optimize route');
      }

      console.log('✅ Optimization completed:', optimizationResults);
      
      // Call the parent's navigation handler with full optimization data
      if (onOptimizeRoute) {
        // Pass comprehensive data for navigation
        onOptimizeRoute({
          type: 'NAVIGATE_TO_OPTIMIZED_ROUTE',
          routeType: routeType,
          selectedCity: selectedCity,
          optimization: optimizationResults,
          metadata: {
            totalLocations: locations.length,
            citiesCount: routeType === 'multi-city' ? new Set(locations.map(l => l.city)).size : 1,
            optimizedAt: new Date().toISOString(),
            algorithm: 'TSP_NEAREST_NEIGHBOR'
          }
        });
        
        console.log('🔄 Navigation triggered - should redirect to optimized route page');
      } else {
        console.error('❌ onOptimizeRoute handler not provided');
        alert('Navigation handler not available. Please check your setup.');
      }
      
    } catch (error) {
      console.error('❌ Optimization failed:', error);
      alert('Failed to optimize route. Please try again.');
    }
  };

  // RENDER SINGLE CITY INTERFACE
  if (routeType === 'single-city') {
    return (
      <div className="neon-location-page">
        {/* Neon Background Effects */}
        <div className="neon-bg-effects">
          <div className="neon-grid"></div>
          <div className="neon-particles"></div>
        </div>

        {/* Single City Header */}
        <div className="neon-page-header">
          <motion.button
            className="neon-back-btn"
            onClick={onBackToHome}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="neon-back-icon">←</span>
            <span>Back to Home</span>
          </motion.button>
          
          <div className="neon-header-content">
            <h1>🏙️ Single City Route Planning</h1>
            <p>Plan efficient routes within a single city - perfect for local deliveries and errands</p>
          </div>

          <div className="neon-location-counter">
            LOCAL MODE • {locations.length} stops
          </div>
        </div>

        <div className="neon-content-layout">
          <div className="neon-input-sidebar">
            {/* City Selection or Display */}
            {!selectedCity || citySelectionMode ? (
              <div className="neon-input-section">
                <h3>Choose Your City</h3>
                <p className="neon-input-subtitle">
                  First, select the city where you want to plan your route
                </p>
                
                <div className="neon-input-container">
                  <div className="neon-input-wrapper">
                    <input
                      type="text"
                      className="neon-location-input"
                      placeholder="Search for your city (e.g., Mumbai, Delhi, Bangalore)..."
                      value={inputValue}
                      onChange={(e) => {
                        setInputValue(e.target.value);
                        handleCitySearch(e.target.value);
                      }}
                      disabled={isOptimizing}
                    />
                    {isLoading && (
                      <div className="neon-input-loading">
                        <div className="neon-spinner"></div>
                      </div>
                    )}
                  </div>

                  {/* City Suggestions */}
                  {citySuggestions.length > 0 && (
                    <div className="neon-suggestions-dropdown" style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      zIndex: 1000,
                      marginTop: '4px'
                    }}>
                      {citySuggestions.map((city) => (
                        <div
                          key={city.id}
                          className="neon-suggestion-item"
                          onClick={() => handleCitySelect(city)}
                        >
                          <div className="neon-suggestion-icon">🏙️</div>
                          <div className="neon-suggestion-details">
                            <div className="neon-suggestion-name">{city.name}</div>
                            <div className="neon-suggestion-address">
                              {city.state && `${city.state}, India`}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Selected City Display */}
                <div className="neon-input-section">
                  <h3>Selected City</h3>
                  <div style={{ 
                    background: 'var(--bg-glass)',
                    padding: 'var(--space-16)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--neon-lime)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 'var(--space-20)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
                      <span style={{ fontSize: '1.5rem' }}>🔒</span>
                      <div>
                        <div style={{ fontWeight: 'bold', color: 'var(--neon-lime)' }}>{selectedCity}</div>
                        <div style={{ fontSize: 'var(--font-size-sm)', opacity: 0.8 }}>Locked City</div>
                      </div>
                    </div>
                    <button 
                      onClick={handleChangeCity}
                      style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        color: 'white',
                        padding: '6px 12px',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontSize: 'var(--font-size-xs)'
                      }}
                      disabled={isOptimizing}
                    >
                      Change
                    </button>
                  </div>
                </div>

                {/* Location Search within City */}
                <div className="neon-input-section">
                  <h3>Add Locations in {selectedCity}</h3>
                  <p className="neon-input-subtitle">
                    Search for places, addresses, or landmarks within {selectedCity}
                  </p>

                  <div className="neon-input-container">
                    <div className="neon-input-wrapper">
                      <input
                        ref={inputRef}
                        type="text"
                        className="neon-location-input"
                        placeholder={`Find places in ${selectedCity}...`}
                        value={inputValue}
                        onChange={(e) => {
                          setInputValue(e.target.value);
                          handleLocationSearch(e.target.value);
                        }}
                        disabled={isOptimizing}
                      />
                      {isLoading && (
                        <div className="neon-input-loading">
                          <div className="neon-spinner"></div>
                        </div>
                      )}
                    </div>

                    {/* Location Suggestions */}
                    {suggestions.length > 0 && (
                      <div className="neon-suggestions-dropdown" style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        zIndex: 1000,
                        marginTop: '4px'
                      }}>
                        {suggestions.map((suggestion) => (
                          <div
                            key={suggestion.id}
                            className="neon-suggestion-item"
                            onClick={() => handleAddLocation(suggestion)}
                          >
                            <div className="neon-suggestion-icon">📍</div>
                            <div className="neon-suggestion-details">
                              <div className="neon-suggestion-name">{suggestion.name}</div>
                              <div className="neon-suggestion-address">📍 {suggestion.city}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Locations List */}
                <div className="neon-locations-list">
                  <h4>Your City Route ({locations.length} stops)</h4>
                  
                  {locations.length > 0 ? (
                    <div className="neon-locations-container">
                      {locations.map((location, index) => (
                        <div key={index} className="neon-location-item">
                          <div className="neon-location-number">{index + 1}</div>
                          <div className="neon-location-details">
                            <div className="neon-location-name">{location.name}</div>
                            <div className="neon-location-address">📍 {location.city}</div>
                          </div>
                          <button 
                            className="neon-remove-btn"
                            onClick={() => handleRemoveLocation(index)}
                            disabled={isOptimizing}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="neon-empty-content">
                      <div className="neon-empty-icon">🏙️</div>
                      <h3>No stops added yet</h3>
                      <p>Add locations within {selectedCity} to build your local route</p>
                    </div>
                  )}
                </div>

                {/* UPDATED Optimize Button with Navigation */}
                <div className="neon-optimize-section">
                  <motion.button
                    className={`neon-optimize-btn ${locations.length < 2 || isOptimizing ? 'disabled' : ''}`}
                    onClick={handleOptimize}
                    disabled={locations.length < 2 || isOptimizing}
                    whileHover={locations.length >= 2 && !isOptimizing ? { 
                      scale: 1.05, 
                      boxShadow: '0 0 30px #00F260' 
                    } : {}}
                    whileTap={locations.length >= 2 && !isOptimizing ? { scale: 0.95 } : {}}
                  >
                    <span className="neon-btn-icon">
                      {isOptimizing ? '🔄' : '🚀'}
                    </span>
                    <span>
                      {isOptimizing 
                        ? 'Optimizing City Route...' 
                        : `Optimize & Navigate (${locations.length} stops)`
                      }
                    </span>
                  </motion.button>

                  {locations.length < 2 && (
                    <p className="neon-optimize-help">
                      Add at least 2 locations to optimize your city route
                    </p>
                  )}

                  {locations.length >= 2 && !isOptimizing && (
                    <p className="neon-optimize-help neon-ready">
                      ✅ Ready to optimize and view your local route!
                    </p>
                  )}

                  {isOptimizing && (
                    <p className="neon-optimize-help neon-ready">
                      🚀 Optimizing route and preparing navigation...
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Map Section */}
          <div className="neon-map-section">
            <div className="neon-map-display">
              <div className="neon-map-empty">
                <div className="neon-empty-content">
                  <div className="neon-empty-icon">🗺️</div>
                  <h3>Interactive Map Preview</h3>
                  <p>Your local route preview will be displayed here. Click optimize to see the full optimized route.</p>
                  
                  <div className="neon-empty-stats">
                    <div className="neon-stat">
                      <span className="neon-stat-number">{selectedCity ? '1' : '0'}</span>
                      <span className="neon-stat-label">City</span>
                    </div>
                    <div className="neon-stat">
                      <span className="neon-stat-number">{locations.length}</span>
                      <span className="neon-stat-label">Stops</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // RENDER MULTIPLE CITY INTERFACE
  if (routeType === 'multi-city') {
    return (
      <div className="neon-location-page">
        {/* Neon Background Effects */}
        <div className="neon-bg-effects">
          <div className="neon-grid"></div>
          <div className="neon-particles"></div>
        </div>

        {/* Multiple City Header */}
        <div className="neon-page-header">
          <motion.button
            className="neon-back-btn"
            onClick={onBackToHome}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="neon-back-icon">←</span>
            <span>Back to Home</span>
          </motion.button>
          
          <div className="neon-header-content">
            <h1>🌐 Multi-City Route Planning</h1>
            <p>Plan epic journeys across multiple cities - perfect for road trips and logistics</p>
          </div>

          <div className="neon-location-counter">
            GLOBAL MODE • {new Set(locations.map(l => l.city)).size} Cities • {locations.length} stops
          </div>
        </div>

        <div className="neon-content-layout">
          <div className="neon-input-sidebar">
            {/* Cities Overview */}
            {locations.length > 0 && (
              <div className="neon-input-section">
                <h3>Cities in Your Route</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)', marginBottom: 'var(--space-16)' }}>
                  {[...new Set(locations.map(loc => loc.city))].map((city, index) => (
                    <div key={city} style={{
                      background: 'var(--gradient-primary)',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: 'var(--font-size-xs)',
                      fontWeight: 'bold'
                    }}>
                      {city} ({locations.filter(loc => loc.city === city).length})
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Global Search */}
            <div className="neon-input-section">
              <h3>Add Global Locations</h3>
              <p className="neon-input-subtitle">
                Search for locations in any city, state, or country
              </p>

              <div className="neon-input-container">
                <div className="neon-input-wrapper">
                  <input
                    ref={inputRef}
                    type="text"
                    className="neon-location-input"
                    placeholder="Search for locations anywhere in the world..."
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      handleLocationSearch(e.target.value);
                    }}
                    disabled={isOptimizing}
                  />
                  {isLoading && (
                    <div className="neon-input-loading">
                      <div className="neon-spinner"></div>
                    </div>
                    )}
                </div>

                {/* Suggestions */}
                {suggestions.length > 0 && (
                  <div className="neon-suggestions-dropdown" style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    zIndex: 1000,
                    marginTop: '4px'
                  }}>
                    {suggestions.map((suggestion) => (
                      <div
                        key={suggestion.id}
                        className="neon-suggestion-item"
                        onClick={() => handleAddLocation(suggestion)}
                      >
                        <div className="neon-suggestion-icon">🌍</div>
                        <div className="neon-suggestion-details">
                          <div className="neon-suggestion-name">{suggestion.name}</div>
                          <div className="neon-suggestion-address">
                            🏙️ {suggestion.city} {suggestion.state && `, ${suggestion.state}`}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Locations List */}
            <div className="neon-locations-list">
              <h4>Your Global Route ({locations.length} destinations)</h4>
              
              {locations.length > 0 ? (
                <div className="neon-locations-container">
                  {locations.map((location, index) => (
                    <div key={index} className="neon-location-item">
                      <div className="neon-location-number">{index + 1}</div>
                      <div className="neon-location-details">
                        <div className="neon-location-name">{location.name}</div>
                        <div className="neon-location-address">
                          🌍 {location.city} {location.state && `, ${location.state}`}
                        </div>
                      </div>
                      <button 
                        className="neon-remove-btn"
                        onClick={() => handleRemoveLocation(index)}
                        disabled={isOptimizing}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="neon-empty-content">
                  <div className="neon-empty-icon">🌐</div>
                  <h3>No destinations added</h3>
                  <p>Add locations from different cities to create your global route</p>
                </div>
              )}
            </div>

            {/* UPDATED Optimize Button with Navigation */}
            <div className="neon-optimize-section">
              <motion.button
                className={`neon-optimize-btn ${locations.length < 2 || isOptimizing ? 'disabled' : ''}`}
                onClick={handleOptimize}
                disabled={locations.length < 2 || isOptimizing}
                whileHover={locations.length >= 2 && !isOptimizing ? { 
                  scale: 1.05, 
                  boxShadow: '0 0 30px #00F260' 
                } : {}}
                whileTap={locations.length >= 2 && !isOptimizing ? { scale: 0.95 } : {}}
              >
                <span className="neon-btn-icon">
                  {isOptimizing ? '🔄' : '🌟'}
                </span>
                <span>
                  {isOptimizing 
                    ? 'Optimizing Global Route...' 
                    : `Optimize & Navigate (${locations.length} destinations)`
                  }
                </span>
              </motion.button>

              {locations.length < 2 && (
                <p className="neon-optimize-help">
                  Add at least 2 locations to optimize your multi-city route
                </p>
              )}

              {locations.length >= 2 && !isOptimizing && (
                <p className="neon-optimize-help neon-ready">
                  ✅ Ready to optimize and view your global journey!
                </p>
              )}

              {isOptimizing && (
                <p className="neon-optimize-help neon-ready">
                  🚀 Optimizing global route and preparing navigation...
                </p>
              )}
            </div>
          </div>

          {/* Map Section */}
          <div className="neon-map-section">
            <div className="neon-map-display">
              <div className="neon-map-empty">
                <div className="neon-empty-content">
                  <div className="neon-empty-icon">🗺️</div>
                  <h3>Interactive Map Preview</h3>
                  <p>Your multi-city route preview will be displayed here. Click optimize to see the full optimized route.</p>
                  
                  <div className="neon-empty-stats">
                    <div className="neon-stat">
                      <span className="neon-stat-number">{new Set(locations.map(l => l.city)).size}</span>
                      <span className="neon-stat-label">Cities</span>
                    </div>
                    <div className="neon-stat">
                      <span className="neon-stat-number">{locations.length}</span>
                      <span className="neon-stat-label">Stops</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fallback
  return <div>Loading route planner...</div>;
};

export default LocationInput;