import React from "react";
import {
  FaHeart,
  FaMapMarkedAlt,
  FaStar
} from "react-icons/fa";

import PlacePhoto from "./PlacePhoto";

function PlaceCard({
  place,
  category,
  city,
  budgetPlan,
  isFavorite,
  onToggleFavorite,
  onOpenMap
}) {
  const name = place.tags?.name || "Unnamed place";
  const rating = place.rating || "4.4";
  const description = place.description || "Recommended according to your destination, budget, and selected preferences.";

  return (
    <article className="place-card">
      <PlacePhoto
        place={place}
        category={category}
        city={city}
      />

      <div className="place-content">
        <div>
          <div className="place-title-row">
            <p className="place-type">
              {category}
            </p>
            <button
              className={isFavorite ? "favorite-btn active" : "favorite-btn"}
              type="button"
              onClick={() => onToggleFavorite(place)}
              aria-label={isFavorite ? "Remove favorite" : "Add favorite"}
            >
              <FaHeart />
            </button>
          </div>
          <h3>
            {name}
          </h3>
          <p>
            {description}
          </p>
        </div>

        <div className="place-meta">
          <span>
            <FaStar /> {rating}/5
          </span>
          <span>
            {budgetPlan?.dailySpend || "Budget matched"}
          </span>
        </div>

        <button
          className="place-map-btn"
          type="button"
          onClick={() => onOpenMap(place)}
        >
          <FaMapMarkedAlt />
          Open map and details
        </button>
      </div>
    </article>
  );
}

export default PlaceCard;
