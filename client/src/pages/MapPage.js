import "./HomePage.css";

import React, { useMemo, useState } from "react";

import {
  useLocation,
  useNavigate
} from "react-router-dom";

import {
  FaExpand,
  FaHeart,
  FaMoon,
  FaStar,
  FaSun
} from "react-icons/fa";

import MapView from "../components/MapView";
import PlacePhoto from "../components/PlacePhoto";

function MapPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [routeInfo, setRouteInfo] = useState(null);
  const [mapTheme, setMapTheme] = useState(
    localStorage.getItem("happyJourneyMapTheme") || "light"
  );
  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("happyJourneyUser") || "null");
    } catch (err) {
      return null;
    }
  });
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    rating: "5",
    comment: ""
  });

  const storedPlan = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem("happyJourneyPlan") || "null");
    } catch (err) {
      return null;
    }
  }, []);

  const plan = location.state?.plan || storedPlan;
  const place = location.state?.place;
  const name = place?.tags?.name || "Selected place";
  const category = location.state?.category || "place";
  const placeKey = `${place?.id || name}-${place?.lat}-${place?.lon}`;
  const favoritesKey = currentUser?.email ? `happyJourney:favorites:${currentUser.email}` : null;
  const reviewsKey = currentUser?.email ? `happyJourney:reviews:${currentUser.email}` : null;
  const [isFavorite, setIsFavorite] = useState(() => {
    try {
      const items = favoritesKey ? JSON.parse(localStorage.getItem(favoritesKey) || "[]") : [];
      return items.some((item) => item.placeKey === placeKey);
    } catch (err) {
      return false;
    }
  });

  const toggleTheme = () => {
    const nextTheme = mapTheme === "light" ? "dark" : "light";
    setMapTheme(nextTheme);
    localStorage.setItem("happyJourneyMapTheme", nextTheme);
  };

  const openFullscreen = () => {
    const mapPanel = document.querySelector(".map-panel");

    if (mapPanel?.requestFullscreen) {
      mapPanel.requestFullscreen();
    }
  };

  React.useEffect(() => {
    try {
      const allReviews = reviewsKey ? JSON.parse(localStorage.getItem(reviewsKey) || "[]") : [];
      setReviews(allReviews.filter((review) => review.placeKey === placeKey));
    } catch (err) {
      setReviews([]);
    }
  }, [reviewsKey, placeKey]);

  const toggleFavorite = () => {
    if (!currentUser || !favoritesKey) {
      alert("Please login to save favorites.");
      return;
    }

    const items = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
    const exists = items.some((item) => item.placeKey === placeKey);
    const updated = exists
      ? items.filter((item) => item.placeKey !== placeKey)
      : [
          {
            placeKey,
            category,
            city: plan.city || plan.to,
            place
          },
          ...items
        ];

    localStorage.setItem(favoritesKey, JSON.stringify(updated));
    setIsFavorite(!exists);
  };

  const submitReview = (event) => {
    event.preventDefault();

    if (!currentUser || !reviewsKey) {
      alert("Please login to add reviews.");
      return;
    }

    if (!reviewForm.comment.trim()) {
      return;
    }

    const allReviews = JSON.parse(localStorage.getItem(reviewsKey) || "[]");
    const newReview = {
      id: Date.now(),
      placeKey,
      placeName: name,
      rating: reviewForm.rating,
      comment: reviewForm.comment.trim(),
      user: currentUser.name,
      date: new Date().toLocaleDateString()
    };
    const updated = [newReview, ...allReviews];

    localStorage.setItem(reviewsKey, JSON.stringify(updated));
    setReviews([newReview, ...reviews]);
    setReviewForm({
      rating: "5",
      comment: ""
    });
  };

  if (!plan || !place) {
    return (
      <div className="results-shell">
        <div className="empty-state">
          <h1>No place selected</h1>
          <p>Please select a hotel, attraction, or restaurant first.</p>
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
    <main className="map-page">
      <div className="map-actions">
        <button
          type="button"
          onClick={() => navigate(-1)}
        >
          Back
        </button>
        <button
          type="button"
          onClick={toggleTheme}
        >
          {mapTheme === "light" ? <FaMoon /> : <FaSun />}
          {mapTheme === "light" ? "Dark" : "Light"}
        </button>
        <button
          type="button"
          onClick={openFullscreen}
        >
          <FaExpand />
          Fullscreen
        </button>
      </div>

      <section className="map-layout">
        <div className="map-panel">
          <MapView
            toCity={name}
            mode={plan.mode}
            destinationLat={place.lat}
            destinationLon={place.lon}
            theme={mapTheme}
            onRouteInfo={setRouteInfo}
          />
        </div>

        <aside className="map-details-panel">
          <PlacePhoto
            place={place}
            category={category}
            city={plan.city || plan.to}
            className="detail-photo"
          />

          <p className="place-type">
            Selected from {plan.to}
          </p>
          <div className="map-place-heading">
            <h1>{name}</h1>
            <button
              className={isFavorite ? "favorite-btn active" : "favorite-btn"}
              type="button"
              onClick={toggleFavorite}
            >
              <FaHeart />
            </button>
          </div>

          <div className="details-list">
            <p><strong>Rating:</strong> {place.rating || "4.5"}/5</p>
            <p><strong>Travel mode:</strong> {plan.mode}</p>
            <p><strong>Total budget:</strong> Rs. {plan.budget}</p>
            <p><strong>Distance:</strong> {routeInfo?.distance || "Calculating"} km</p>
            <p><strong>ETA:</strong> {routeInfo?.duration || "Calculating"} mins</p>
            <p><strong>Coordinates:</strong> {place.lat}, {place.lon}</p>
          </div>

          <div className="budget-card">
            <h2>AI budget split</h2>
            <p>Hotel: {plan.budgetPlan.hotel}</p>
            <p>Food: {plan.budgetPlan.food}</p>
            <p>Travel: {plan.budgetPlan.travel}</p>
            <p>Emergency: {plan.budgetPlan.emergency}</p>
          </div>

          <div className="review-card">
            <h2>Reviews</h2>
            <form className="review-form compact" onSubmit={submitReview}>
              <label>
                Rating
                <select
                  value={reviewForm.rating}
                  onChange={(event) => setReviewForm({
                    ...reviewForm,
                    rating: event.target.value
                  })}
                >
                  <option value="5">5 stars</option>
                  <option value="4">4 stars</option>
                  <option value="3">3 stars</option>
                  <option value="2">2 stars</option>
                  <option value="1">1 star</option>
                </select>
              </label>
              <label>
                Comment
                <textarea
                  placeholder="Share your experience"
                  value={reviewForm.comment}
                  onChange={(event) => setReviewForm({
                    ...reviewForm,
                    comment: event.target.value
                  })}
                />
              </label>
              <button type="submit">
                <FaStar /> Add review
              </button>
            </form>

            {reviews.length > 0 ? (
              reviews.map((review) => (
                <article className="review-row light" key={review.id}>
                  <strong>{review.rating}/5 by {review.user}</strong>
                  <p>{review.comment}</p>
                  <span>{review.date}</span>
                </article>
              ))
            ) : (
              <p>No reviews yet.</p>
            )}
          </div>
        </aside>
      </section>
    </main>
  );
}

export default MapPage;
