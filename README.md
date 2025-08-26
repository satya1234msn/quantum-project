# Quantum Fleet Pro - Frontend

A modern React.js frontend for the Quantum Fleet Pro route optimization application that leverages both quantum and classical algorithms for efficient delivery route planning.

## 🚀 Features

- **Dual Mode Operation**
  - **Single City Mode**: Optimize routes within a city with up to 4 delivery points
  - **Multiple Cities Mode**: Optimize routes across multiple cities (up to 4 cities)

- **Interactive Map Visualization**
  - Real-time route visualization using Leaflet maps
  - Custom markers for depots and delivery points
  - Animated route polylines with distance labels
  - Responsive map interface

- **Advanced Analytics**
  - Quantum vs Classical algorithm comparison
  - Performance metrics (efficiency, time saved, fuel savings)
  - Point-to-point distance calculations
  - Environmental impact insights

- **Modern UI/UX**
  - Glassmorphism design with gradient backgrounds
  - Smooth animations and transitions
  - Responsive design for mobile and desktop
  - Loading states and error handling

## 🛠 Technology Stack

- **React 18.2.0** - Component-based UI framework
- **React Router DOM** - Client-side routing
- **Leaflet** - Interactive maps
- **OpenStreetMap** - Map tiles and geocoding
- **Modern CSS** - Custom styling with advanced effects

## 📂 Project Structure

```
frontend/
│
├── public/
│   └── index.html              # Main HTML template
│
├── src/
│   ├── components/
│   │   ├── MapView.js          # Leaflet map with markers and routes
│   │   ├── LocationForm.js     # Input forms for locations
│   │   └── RouteInfo.js        # Route analysis and metrics
│   │
│   ├── App.js                  # Main app component with routing
│   ├── index.js                # React app bootstrap
│   └── styles.css              # Global styling and components
│
├── package.json                # Dependencies and scripts
└── README.md                   # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
# or
yarn build
```

This creates an optimized build in the `build/` folder ready for deployment.

## 🎯 Usage Guide

### 1. Home Page
- Click "Path Finding" to start route optimization

### 2. Mode Selection
- Choose between "Inside 1 City" or "Multiple Cities"

### 3. Location Input
**Single City Mode:**
- Enter city name (e.g., "Mumbai, India")
- Add 2-4 delivery points within the city

**Multiple Cities Mode:**
- Enter 2-4 city names for inter-city routing

### 4. Route Optimization
- Click "Optimize Route" to process with quantum algorithms
- View loading animation while optimization runs

### 5. Results Visualization
- Interactive map showing optimized route
- Point-to-point distances and total route distance
- Performance metrics and insights
- Quantum vs Classical analytics comparison

## 🔧 Configuration

### Map Settings
The app uses OpenStreetMap for map tiles and Nominatim for geocoding. No API keys required for basic usage.

### Backend Integration
The frontend is designed to connect to a Flask backend. Update the API endpoints in:
- `App.js` - Route optimization calls
- `MapView.js` - Route data processing

### Customization
- **Colors**: Modify CSS custom properties in `styles.css`
- **Animations**: Adjust keyframes and transitions
- **Map**: Customize markers and polyline styles in `MapView.js`

## 🔌 Backend Integration

This frontend is designed to work with a Flask backend with the following structure:

```
backend/
├── app.py               # Flask application with API endpoints
├── tsp_solver.py        # TSP computation (Qiskit + ORS logic)
├── requirements.txt     # Python dependencies
└── .env                 # Environment variables
```

### Expected API Endpoints

- `POST /api/optimize-route` - Route optimization endpoint
- `GET /api/analytics` - Performance analytics endpoint

### API Request Format
```json
{
  "mode": "city" | "cities",
  "locations": ["Location 1", "Location 2", "..."],
  "algorithm": "quantum" | "classical"
}
```

## 🎨 Design System

### Color Palette
- **Primary**: Linear gradient from #667eea to #764ba2
- **Secondary**: #4FACFE (Quantum Blue)
- **Success**: #10B981 (Emerald)
- **Warning**: #F59E0B (Amber)
- **Error**: #EF4444 (Red)

### Typography
- **Font Family**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800

### Effects
- Glassmorphism with backdrop-filter blur
- Smooth animations and transitions
- Gradient backgrounds and text
- Pulsing and glow animations for quantum elements

## 🚀 Deployment

### Netlify/Vercel
1. Build the project: `npm run build`
2. Deploy the `build/` folder to your hosting platform

### Docker
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npx", "serve", "-s", "build"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

## 🐛 Troubleshooting

### Common Issues

1. **Map not loading**
   - Check internet connection for OpenStreetMap tiles
   - Verify Leaflet CSS is properly imported

2. **Geocoding failures**
   - OpenStreetMap Nominatim has rate limits
   - App includes fallback coordinates for major cities

3. **Build errors**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check Node.js version compatibility

### Development Tips

- Use React Developer Tools browser extension for debugging
- Check browser console for error messages
- Test with different city names and locations
- Verify responsive design on multiple screen sizes

## 📧 Support

For technical support or questions about the frontend implementation, please create an issue in the repository or contact the development team.

## 🔮 Future Enhancements

- **Real-time tracking** integration
- **Multiple vehicle** route optimization
- **Advanced filters** (vehicle type, time windows)
- **Route sharing** and export features
- **Progressive Web App** (PWA) capabilities
- **Dark/Light theme** toggle
- **Multi-language** support

---

Built with ❤️ using React.js and modern web technologies