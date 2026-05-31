import React from "react";

import {
  Routes,
  Route
} from "react-router-dom";

import HomePage from "./pages/HomePage";

import CategoryPage from "./pages/CategoryPage";

import MapPage from "./pages/MapPage";

function App() {

  return (

    <Routes>

      <Route
        path="/"
        element={<HomePage />}
      />

      <Route
        path="/category/:type"
        element={<CategoryPage />}
      />

      <Route
        path="/map"
        element={<MapPage />}
      />

    </Routes>

  );
}

export default App;
