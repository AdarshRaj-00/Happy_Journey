import "./HomePage.css";

import React, { useMemo, useState } from "react";

import {
  useLocation,
  useNavigate,
  useParams
} from "react-router-dom";

import PlaceCard from "../components/PlaceCard";

const categoryTitles = {
  hotels: "Hotels",
  attractions: "Attractions",
  restaurants: "Restaurants"
};

function getUserStorageKey(type, user) {
  return user?.email ? `happyJourney:${type}:${user.email}` : null;
}

function getPlaceKey(place) {
  return `${place.id || place.tags?.name}-${place.lat}-${place.lon}`;
}

function getNamedPlaces(items = []) {
  return items
    .filter((item) => item.tags?.name && item.lat && item.lon)
    .slice(0, 12)
    .map((item, index) => ({
      ...item,
      rating: `4.${(index % 5) + 3}`,
      description: buildDescription(item, index)
    }));
}

function buildDescription(place, index) {
  const tags = place.tags || {};

  if (tags.tourism === "hotel") {
    return index < 3
      ? "A strong stay option near your destination with easy access to nearby places."
      : "A practical stay option selected from your destination area.";
  }

  if (tags.amenity === "restaurant" || tags.amenity === "cafe" || tags.amenity === "fast_food") {
    return "Food option matched with your food preference and travel plan.";
  }

  if (tags.amenity === "place_of_worship") {
    return "Religious place matched with your selected faith interest.";
  }

  return "A destination-side attraction selected from your travel preferences.";
}

function CategoryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { type } = useParams();
  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("happyJourneyUser") || "null");
    } catch (err) {
      return null;
    }
  });
  const [favorites, setFavorites] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem("happyJourneyUser") || "null");
      const key = getUserStorageKey("favorites", user);
      return key ? JSON.parse(localStorage.getItem(key) || "[]") : [];
    } catch (err) {
      return [];
    }
  });

  const storedPlan = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem("happyJourneyPlan") || "null");
    } catch (err) {
      return null;
    }
  }, []);

  const plan = location.state?.plan || storedPlan;
  const recommendations = plan?.recommendations || {};
  const places = getNamedPlaces(recommendations[type]);
  const title = categoryTitles[type] || "Results";

  const openMap = (place) => {
    navigate("/map", {
      state: {
        plan,
        category: type,
        place
      }
    });
  };

  const toggleFavorite = (place) => {
    if (!currentUser) {
      alert("Please login to save favorites.");
      return;
    }

    const key = getUserStorageKey("favorites", currentUser);
    const placeKey = getPlaceKey(place);
    const exists = favorites.some((item) => item.placeKey === placeKey);
    const nextFavorites = exists
      ? favorites.filter((item) => item.placeKey !== placeKey)
      : [
          {
            placeKey,
            category: type,
            city: plan.city || plan.to,
            place
          },
          ...favorites
        ];

    setFavorites(nextFavorites);
    localStorage.setItem(key, JSON.stringify(nextFavorites));
  };

  if (!plan) {
    return (
      <div className="results-shell">
        <div className="empty-state">
          <h1>No plan found</h1>
          <p>Please create a journey first so recommendations can be analyzed.</p>
          <button
            type="button"
            onClick={() => navigate("/")}
          >
            Back to planner
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="results-shell">
      <div className="results-topbar">
        <button
          type="button"
          onClick={() => navigate("/", {
            state: {
              reopenCategoryModal: true
            }
          })}
        >
          Back
        </button>
        <div>
          <span>{plan.from} to {plan.to}</span>
          <h1>{title} for your journey</h1>
        </div>
      </div>

      <section className="budget-strip">
        <div>
          <span>Total budget</span>
          <strong>Rs. {plan.budget}</strong>
        </div>
        <div>
          <span>Stay</span>
          <strong>{plan.budgetPlan.hotel}</strong>
        </div>
        <div>
          <span>Food</span>
          <strong>{plan.budgetPlan.food}</strong>
        </div>
        <div>
          <span>Travel</span>
          <strong>{plan.budgetPlan.travel}</strong>
        </div>
        <div>
          <span>Emergency</span>
          <strong>{plan.budgetPlan.emergency}</strong>
        </div>
      </section>

      <section className="place-grid">
        {places.length > 0 ? (
          places.map((place) => (
            <PlaceCard
              key={`${place.id}-${place.lat}-${place.lon}`}
              place={place}
              category={type}
              city={plan.city || plan.to}
              budgetPlan={plan.budgetPlan}
              isFavorite={favorites.some((item) => item.placeKey === getPlaceKey(place))}
              onToggleFavorite={toggleFavorite}
              onOpenMap={openMap}
            />
          ))
        ) : (
          <div className="empty-state wide">
            <h2>No {title.toLowerCase()} found</h2>
            <p>Try a nearby city, wider preference, or different destination.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default CategoryPage;
