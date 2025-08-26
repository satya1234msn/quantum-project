import React, { useState, useEffect, useRef } from 'react';

const LocationForm = ({
  onAddLocation,
  maxLocations = 4,
  currentLocationCount = 0,
  mode = 'single',
  cityName = ''
}) => {
  const [locationName, setLocationName] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);

  // Get location suggestions
  const fetchSuggestions = async (input) => {
    if (input.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      setIsLoading(true);
      let searchQuery = input.trim();

      // For single city mode, append city name
      if (mode === 'single' && cityName) {
        searchQuery = `${input}, ${cityName}`;
      }

      // Use Nominatim for geocoding suggestions
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=6&addressdetails=1&countrycodes=in`
      );

      if (response.ok) {
        const data = await response.json();
        const suggestionList = data.map(item => ({
          name: item.name || item.display_name.split(',')[0],
          fullAddress: item.display_name,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          type: item.type || 'location'
        }));

        setSuggestions(suggestionList);
        setShowSuggestions(suggestionList.length > 0 && input.length >= 2);
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setIsLoading(false);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Debounced suggestion fetching
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSuggestions(locationName);
    }, 300);

    return () => clearTimeout(timer);
  }, [locationName, mode, cityName]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!locationName.trim() || currentLocationCount >= maxLocations) {
      return;
    }

    try {
      setIsLoading(true);
      let searchQuery = locationName.trim();

      if (mode === 'single' && cityName) {
        searchQuery = `${locationName.trim()}, ${cityName}`;
      }

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&addressdetails=1`
      );

      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          const result = data[0];
          const locationData = {
            id: Date.now(),
            name: locationName.trim(),
            lat: parseFloat(result.lat),
            lng: parseFloat(result.lon),
            address: result.display_name
          };

          onAddLocation(locationData);
          setLocationName('');
          setShowSuggestions(false);
        } else {
          alert(`Unable to find "${locationName}". Please try a more specific address.`);
        }
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error geocoding location:', error);
      alert(`Error finding location. Please try again.`);
      setIsLoading(false);
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    if (currentLocationCount >= maxLocations) return;

    const locationData = {
      id: Date.now(),
      name: suggestion.name,
      lat: suggestion.lat,
      lng: suggestion.lng,
      address: suggestion.fullAddress
    };

    onAddLocation(locationData);
    setLocationName('');
    setShowSuggestions(false);
  };

  // Hide suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (inputRef.current && !inputRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isAtMaxCapacity = currentLocationCount >= maxLocations;

  return (
    <div className="location-form-container">
      <div className="form-header">
        <h3>Add Location {currentLocationCount + 1}</h3>
        <p className="form-subtitle">
          {mode === 'single'
            ? `Add locations in ${cityName}`
            : 'Add locations from any city'
          }
        </p>
      </div>

      <form onSubmit={handleSubmit} className="location-form">
        <div className="input-group">
          <label htmlFor="location-input" className="input-label">
            Location Name or Address
          </label>
          <div className="input-wrapper" ref={inputRef}>
            <input
              id="location-input"
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              onFocus={() => {
                if (locationName.length >= 2 && suggestions.length > 0) {
                  setShowSuggestions(true);
                }
              }}
              placeholder={mode === 'single'
                ? 'e.g., Railway Station, Hospital, Main Market'
                : 'e.g., Mumbai Central, Delhi Red Fort'
              }
              className="location-input"
              disabled={isAtMaxCapacity}
              autoComplete="off"
            />

            {isLoading && (
              <div className="input-loading">
                <span className="animate-spin">⚡</span>
              </div>
            )}

            {showSuggestions && suggestions.length > 0 && (
              <div className="suggestions-dropdown">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="suggestion-item"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    <div className="suggestion-icon">📍</div>
                    <div className="suggestion-details">
                      <div className="suggestion-name">{suggestion.name}</div>
                      <div className="suggestion-address">{suggestion.fullAddress}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="add-location-btn"
          disabled={!locationName.trim() || isLoading || isAtMaxCapacity}
        >
          <span className="btn-icon">
            {isLoading ? <span className="animate-spin">⚡</span> : '📍'}
          </span>
          <span className="btn-text">
            {isLoading ? 'Finding...' : 'Add Location'}
          </span>
        </button>

        <div className="location-progress">
          <span className="progress-text">
            {currentLocationCount} / {maxLocations} locations added
          </span>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${(currentLocationCount / maxLocations) * 100}%` }}
            />
          </div>
        </div>

        {isAtMaxCapacity && (
          <div className="max-notice">
            ✅ Maximum locations reached. Ready to optimize!
          </div>
        )}
      </form>
    </div>
  );
};

export default LocationForm;