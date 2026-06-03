# HappyJourney

HappyJourney is a smart travel planning web app that helps users plan trips using location, budget, transport mode, food preference, travel style, religious interest, and live map details. It recommends hotels, restaurants, and attractions, then lets users open selected places on a map with route, distance, ETA, favorites, and reviews.

![HappyJourney Front Page](docs/happyjourney-front-page.svg)

## Live Links

- Frontend Live: [https://happy-journey.vercel.app](https://happy-journey.vercel.app)
- Backend Live: [https://happy-journey-gwmp.onrender.com](https://happy-journey-gwmp.onrender.com)

Example deployment targets:
- Frontend: Vercel, Netlify, Render Static Site
- Backend: Render, Railway, Cyclic, Fly.io

## Features

- Smart trip form with From, To, Budget, and Transport Mode
- GPS current-location detection
- Address suggestions using OpenStreetMap Nominatim
- Travel preferences for attraction type, food, style, and religion
- Category chooser after planning: Hotels, Attractions, Restaurants
- Results filtered from backend recommendation data
- Real public place photos where available using Wikimedia Commons
- Interactive map with route, ETA, distance, dark/light map mode, fullscreen, and re-centre
- Vehicle-style user marker based on selected travel mode
- Favorites for hotels, restaurants, and attractions
- Saved Places menu panel
- Local demo login/register flow
- User-scoped local trips, favorites, and reviews
- Review form for HappyJourney and selected places
- Responsive layout for desktop, tablet, and mobile

## Tech Stack

### Frontend

- React
- React Router DOM
- Axios
- React Icons
- Leaflet
- React Leaflet
- CSS3
- LocalStorage and SessionStorage

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- Axios
- CORS
- dotenv

### APIs and Map Services

- OpenStreetMap Nominatim for geocoding and reverse geocoding
- Overpass API for hotels, restaurants, attractions, and religious places
- OSRM routing API for route distance and ETA
- Wikimedia Commons API for public place photos
- Browser Geolocation API for live user location

## Project Structure

```text
HappyJourney/
  client/
    src/
      components/
      pages/
      api.js
      App.js
  server/
    models/
    routes/
    index.js
  docs/
    happyjourney-front-page.svg
  README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd HappyJourney
```

### 2. Start the Backend

```bash
cd server
npm install
npm start
```

Backend runs on:

```text
http://localhost:5000
```

### 3. Start the Frontend

```bash
cd client
npm install
npm start
```

Frontend runs on:

```text
http://localhost:3000
```

## Environment Variables

Create a `.env` file inside `server/`:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
CLIENT_URL=https://happy-journey.vercel.app
```

Create a `.env` file inside `client/` when running locally or configuring deployment:

```env
REACT_APP_API_URL=https://happy-journey-gwmp.onrender.com
```

The frontend API client uses:

```js
baseURL: process.env.REACT_APP_API_URL || "https://happy-journey-gwmp.onrender.com"
```

### Render Backend Environment Variables

```text
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=https://happy-journey.vercel.app
```

### Vercel Frontend Environment Variables

```text
REACT_APP_API_URL=https://happy-journey-gwmp.onrender.com
```

### Vercel Settings

```text
Framework Preset: Create React App
Root Directory: client
Build Command: npm run build
Output Directory: build
Install Command: npm install
```

### Render Settings

```text
Root Directory: server
Build Command: npm install
Start Command: npm start
```

## Main API

```http
POST /api/places/:city
```

Request body:

```json
{
  "preferences": {
    "attraction": "nature",
    "foodPreference": "both",
    "travelStyle": "balanced",
    "religion": "hindu"
  },
  "budget": "10000",
  "mode": "car"
}
```

Response includes:

- hotels
- restaurants
- attractions
- selected budget
- selected travel mode
- selected recommendation category

## Current Status

The app has a working frontend, backend recommendation API, live map flow, local demo login, local favorites, and local reviews.

Planned Phase 3 upgrades:

- Real JWT authentication
- Protected routes
- MongoDB-backed saved trips
- MongoDB-backed favorites
- MongoDB-backed reviews with user id, rating, comment, and date
- Shareable itineraries

## Author

HappyJourney by Adarsh Raj.
