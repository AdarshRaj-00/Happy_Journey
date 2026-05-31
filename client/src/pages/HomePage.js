import "./HomePage.css";

import api from "../api";

import React, { useEffect, useState } from "react";

import {
  useLocation,
  useNavigate
} from "react-router-dom";

import {
  FaBars,
  FaCar,
  FaCog,
  FaHeart,
  FaHome,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaPlaneDeparture,
  FaRegCalendarAlt,
  FaRoute,
  FaSignOutAlt,
  FaStar,
  FaSuitcaseRolling,
  FaTimes,
  FaUserCircle
} from "react-icons/fa";

import CategoryModal from "../components/CategoryModal";

function calculateBudgetPlan(totalBudget) {
  const budget = Number(totalBudget) || 0;

  return {
    hotel: `Rs. ${Math.round(budget * 0.4)}`,
    food: `Rs. ${Math.round(budget * 0.25)}`,
    travel: `Rs. ${Math.round(budget * 0.2)}`,
    emergency: `Rs. ${Math.round(budget * 0.15)}`,
    dailySpend: `Rs. ${Math.round(budget * 0.3)} expected spend`
  };
}

function getUserStorageKey(type, user) {
  return user?.email ? `happyJourney:${type}:${user.email}` : null;
}

function readUserList(type, user) {
  const key = getUserStorageKey(type, user);

  if (!key) {
    return [];
  }

  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch (err) {
    return [];
  }
}

function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [budget, setBudget] = useState("");
  const [mode, setMode] = useState("car");

  const [fromSuggestions, setFromSuggestions] = useState([]);
  const [toSuggestions, setToSuggestions] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [activeMenuPanel, setActiveMenuPanel] = useState(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [activePlan, setActivePlan] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    rating: "5",
    comment: ""
  });
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [authMessage, setAuthMessage] = useState("");

  const [preferences, setPreferences] = useState({
    attraction: "",
    travelStyle: "",
    foodPreference: "",
    tripType: "",
    stayType: "",
    activityType: "",
    transportPriority: "",
    nightlife: "",
    religiousInterest: "",
    shoppingInterest: "",
    religion: ""
  });

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("happyJourneyUser")) || null;

    setCurrentUser(storedUser);
    setHistory(readUserList("history", storedUser));
    setSavedPlaces(readUserList("favorites", storedUser));
    setReviews(readUserList("reviews", storedUser));
    getCurrentLocation(false);
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem("happyJourneyShowCategoryModal") !== "true") {
      return;
    }

    try {
      const storedPlan = JSON.parse(sessionStorage.getItem("happyJourneyPlan") || "null");

      if (storedPlan) {
        setActivePlan(storedPlan);
        setFrom(storedPlan.from || "");
        setTo(storedPlan.to || "");
        setBudget(storedPlan.budget || "");
        setMode(storedPlan.mode || "car");
        setPreferences(storedPlan.preferences || {
          attraction: "",
          travelStyle: "",
          foodPreference: "",
          tripType: "",
          stayType: "",
          activityType: "",
          transportPriority: "",
          nightlife: "",
          religiousInterest: "",
          shoppingInterest: "",
          religion: ""
        });
        setShowCategoryModal(true);
      }
    } catch (err) {
      console.log(err);
    } finally {
      sessionStorage.removeItem("happyJourneyShowCategoryModal");
    }
  }, []);

  useEffect(() => {
    if (!location.state?.reopenCategoryModal) {
      return;
    }

    try {
      const storedPlan = JSON.parse(sessionStorage.getItem("happyJourneyPlan") || "null");

      if (storedPlan) {
        setActivePlan(storedPlan);
        setFrom(storedPlan.from || "");
        setTo(storedPlan.to || "");
        setBudget(storedPlan.budget || "");
        setMode(storedPlan.mode || "car");
        setPreferences(storedPlan.preferences || {
          attraction: "",
          travelStyle: "",
          foodPreference: "",
          tripType: "",
          stayType: "",
          activityType: "",
          transportPriority: "",
          nightlife: "",
          religiousInterest: "",
          shoppingInterest: "",
          religion: ""
        });
        setShowCategoryModal(true);
      }
    } catch (err) {
      console.log(err);
    }
  }, [location.state?.reopenCategoryModal]);

  const updatePreference = (key, value) => {
    setPreferences((current) => ({
      ...current,
      [key]: value,
      ...(key === "religion" && value ? { religiousInterest: "yes" } : {})
    }));
  };

  const fetchSuggestions = async (query, type) => {
    if (!query.trim()) {
      if (type === "from") {
        setFromSuggestions([]);
      } else {
        setToSuggestions([]);
      }
      return;
    }

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
      );
      const data = await response.json();

      if (type === "from") {
        setFromSuggestions(data);
      } else {
        setToSuggestions(data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const getCurrentLocation = async (showAlert = true) => {
    if (!navigator.geolocation) {
      if (showAlert) {
        setError("GPS is not supported in this browser.");
      }
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();

          if (data.display_name) {
            setFrom(data.display_name);
          }
        } catch (err) {
          console.log(err);
        }
      },
      () => {
        if (showAlert) {
          setError("Please allow location permission or type your address.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const saveHistory = (trip) => {
    if (!currentUser) {
      return;
    }

    const key = getUserStorageKey("history", currentUser);
    const updated = [trip, ...history.slice(0, 4)];

    setHistory(updated);
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const planTrip = async () => {
    setError("");
    setShowCategoryModal(false);

    if (!from || !to || !budget) {
      setError("Please fill From, To, and Budget before planning.");
      return;
    }

    try {
      setLoading(true);

      const cleanCity = to.split(",")[0];
      const response = await api.post(
        `/api/places/${cleanCity}`,
        {
          preferences,
          budget,
          mode
        }
      );

      const plan = {
        from,
        to,
        city: cleanCity,
        budget,
        mode,
        preferences,
        budgetPlan: calculateBudgetPlan(budget),
        recommendations: response.data
      };

      setActivePlan(plan);
      sessionStorage.setItem("happyJourneyPlan", JSON.stringify(plan));
      saveHistory({ from, to, budget });
      setShowCategoryModal(true);
    } catch (err) {
      console.log(err);
      setError("Server busy. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const selectCategory = (type) => {
    setShowCategoryModal(false);
    sessionStorage.setItem("happyJourneyShowCategoryModal", "true");
    navigate(`/category/${type}`, {
      state: {
        plan: activePlan
      }
    });
  };

  const renderSuggestions = (items, onSelect) => {
    if (!items.length) {
      return null;
    }

    return (
      <div className="suggestion-box">
        {items.map((place) => (
          <button
            key={`${place.place_id}-${place.lat}-${place.lon}`}
            type="button"
            onClick={() => onSelect(place.display_name)}
          >
            {place.display_name}
          </button>
        ))}
      </div>
    );
  };

  const openLogin = (mode = "login") => {
    setAuthMode(mode);
    setAuthMessage("");
    setShowLogin(true);
    setShowMenu(false);
  };

  const handleAuthSubmit = (event) => {
    event.preventDefault();
    setAuthMessage("");

    if (authMode === "register" && !authForm.name.trim()) {
      setAuthMessage("Please enter your name.");
      return;
    }

    if (!authForm.email.includes("@")) {
      setAuthMessage("Please enter a valid email address.");
      return;
    }

    if (authForm.password.length < 6) {
      setAuthMessage("Password must be at least 6 characters.");
      return;
    }

    const nextUser = {
      name: authForm.name.trim() || authForm.email.split("@")[0],
      email: authForm.email
    };

    localStorage.setItem("happyJourneyUser", JSON.stringify(nextUser));
    setCurrentUser(nextUser);
    setHistory(readUserList("history", nextUser));
    setSavedPlaces(readUserList("favorites", nextUser));
    setReviews(readUserList("reviews", nextUser));
    setShowLogin(false);
    setAuthForm({
      name: "",
      email: "",
      password: ""
    });
  };

  const logout = () => {
    localStorage.removeItem("happyJourneyUser");
    sessionStorage.removeItem("happyJourneyPlan");
    sessionStorage.removeItem("happyJourneyShowCategoryModal");
    setCurrentUser(null);
    setHistory([]);
    setSavedPlaces([]);
    setReviews([]);
    setActiveMenuPanel(null);
    setShowMenu(false);
  };

  const openMenuPanel = (panel) => {
    setShowMenu(false);
    setSavedPlaces(readUserList("favorites", currentUser));
    setReviews(readUserList("reviews", currentUser));
    setHistory(readUserList("history", currentUser));
    setActiveMenuPanel(panel);
  };

  const removeFavorite = (placeKey) => {
    const key = getUserStorageKey("favorites", currentUser);
    const updated = savedPlaces.filter((item) => item.placeKey !== placeKey);

    setSavedPlaces(updated);

    if (key) {
      localStorage.setItem(key, JSON.stringify(updated));
    }
  };

  const saveMenuReview = (event) => {
    event.preventDefault();

    if (!currentUser) {
      openLogin("login");
      return;
    }

    if (!reviewForm.comment.trim()) {
      return;
    }

    const key = getUserStorageKey("reviews", currentUser);
    const newReview = {
      id: Date.now(),
      placeName: "HappyJourney",
      rating: reviewForm.rating,
      comment: reviewForm.comment.trim(),
      user: currentUser.name,
      date: new Date().toLocaleDateString()
    };
    const updated = [newReview, ...reviews];

    setReviews(updated);
    localStorage.setItem(key, JSON.stringify(updated));
    setReviewForm({
      rating: "5",
      comment: ""
    });
  };

  const menuPanelTitles = {
    trips: "My Trips",
    saved: "Saved Places",
    itineraries: "Itineraries",
    reviews: "Reviews",
    profile: "Profile",
    settings: "Settings",
    contact: "Contact"
  };

  return (
    <div className="homepage">
      {showLogin && (
        <div className="login-popup">
          <form
            className="login-card"
            onSubmit={handleAuthSubmit}
          >
            <button
              className="auth-close-btn"
              type="button"
              onClick={() => setShowLogin(false)}
              aria-label="Close login"
            >
              <FaTimes />
            </button>

            <div className="auth-header">
              <FaUserCircle />
              <div>
                <h2>{authMode === "login" ? "Welcome back" : "Create account"}</h2>
                <p>Use a local demo account now. JWT backend comes in Phase 3.</p>
              </div>
            </div>

            <div className="auth-tabs">
              <button
                className={authMode === "login" ? "active" : ""}
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthMessage("");
                }}
              >
                Login
              </button>
              <button
                className={authMode === "register" ? "active" : ""}
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setAuthMessage("");
                }}
              >
                Register
              </button>
            </div>

            <button
              className="google-btn"
              type="button"
              onClick={() => setAuthMessage("Google login needs OAuth setup in the backend.")}
            >
              Continue with Google
            </button>
            <button
              className="github-btn"
              type="button"
              onClick={() => setAuthMessage("GitHub login needs OAuth setup in the backend.")}
            >
              Continue with GitHub
            </button>

            {authMode === "register" && (
              <label className="auth-field">
                Name
                <input
                  type="text"
                  placeholder="Your name"
                  value={authForm.name}
                  onChange={(event) => setAuthForm({
                    ...authForm,
                    name: event.target.value
                  })}
                />
              </label>
            )}

            <label className="auth-field">
              Email
              <input
                type="email"
                placeholder="you@example.com"
                value={authForm.email}
                onChange={(event) => setAuthForm({
                  ...authForm,
                  email: event.target.value
                })}
              />
            </label>

            <label className="auth-field">
              Password
              <input
                type="password"
                placeholder="Minimum 6 characters"
                value={authForm.password}
                onChange={(event) => setAuthForm({
                  ...authForm,
                  password: event.target.value
                })}
              />
            </label>

            {authMessage && (
              <p className="auth-message">
                {authMessage}
              </p>
            )}

            <button className="login-submit" type="submit">
              {authMode === "login" ? "Login" : "Register"}
            </button>
            <button
              className="skip-btn"
              type="button"
              onClick={() => setShowLogin(false)}
            >
              Skip for Now
            </button>
          </form>
        </div>
      )}

      {showMenu && (
        <div
          className="menu-backdrop"
          onClick={() => setShowMenu(false)}
        >
          <aside
            className="side-menu"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="side-menu-header">
              <div>
                <span>HappyJourney</span>
                <h2>{currentUser ? currentUser.name : "Guest traveler"}</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowMenu(false)}
                aria-label="Close menu"
              >
                <FaTimes />
              </button>
            </div>

            <div className="menu-list">
              <button type="button" onClick={() => setShowMenu(false)}>
                <FaHome /> Home
              </button>
              <button type="button" onClick={() => openMenuPanel("trips")}>
                <FaSuitcaseRolling /> My Trips
              </button>
              <button type="button" onClick={() => openMenuPanel("saved")}>
                <FaHeart /> Saved Places
              </button>
              <button type="button" onClick={() => openMenuPanel("itineraries")}>
                <FaRegCalendarAlt /> Itineraries
              </button>
              <button type="button" onClick={() => openMenuPanel("reviews")}>
                <FaStar /> Reviews
              </button>
              <button type="button" onClick={() => currentUser ? openMenuPanel("profile") : openLogin("login")}>
                <FaUserCircle /> Profile
              </button>
              <button type="button" onClick={() => openMenuPanel("settings")}>
                <FaCog /> Settings
              </button>
              <button type="button" onClick={() => openMenuPanel("contact")}>
                <FaPhoneAlt /> Contact
              </button>
            </div>

            <div className="menu-footer">
              {currentUser ? (
                <button type="button" onClick={logout}>
                  <FaSignOutAlt /> Logout
                </button>
              ) : (
                <button type="button" onClick={() => openLogin("register")}>
                  <FaUserCircle /> Register / Login
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {activeMenuPanel && (
        <div className="panel-backdrop">
          <section className="menu-panel">
            <div className="menu-panel-header">
              <div>
                <span>Menu</span>
                <h2>{menuPanelTitles[activeMenuPanel]}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveMenuPanel(null)}
                aria-label="Close panel"
              >
                <FaTimes />
              </button>
            </div>

            {activeMenuPanel === "trips" && (
              <div className="panel-content">
                {!currentUser ? (
                  <div className="panel-empty-state">
                    <p className="panel-empty">Login to see your trips.</p>
                    <button type="button" onClick={() => openLogin("login")}>Login</button>
                  </div>
                ) : history.length > 0 ? (
                  history.map((trip, index) => (
                    <button
                      className="trip-row"
                      key={`${trip.from}-${trip.to}-${index}`}
                      type="button"
                      onClick={() => {
                        setFrom(trip.from);
                        setTo(trip.to);
                        setBudget(trip.budget || "");
                        setActiveMenuPanel(null);
                      }}
                    >
                      <strong>{trip.from.split(",")[0]} to {trip.to.split(",")[0]}</strong>
                      <span>Budget: Rs. {trip.budget || "not saved"}</span>
                    </button>
                  ))
                ) : (
                  <p className="panel-empty">No trips yet. Plan one journey and it will appear here.</p>
                )}
              </div>
            )}

            {activeMenuPanel === "saved" && (
              <div className="panel-content">
                {!currentUser ? (
                  <div className="panel-empty-state">
                    <p className="panel-empty">Login to save and view favorite places.</p>
                    <button type="button" onClick={() => openLogin("login")}>Login</button>
                  </div>
                ) : savedPlaces.length > 0 ? (
                  savedPlaces.map((item) => (
                    <div className="saved-row" key={item.placeKey}>
                      <div>
                        <strong>{item.place?.tags?.name || "Saved place"}</strong>
                        <span>{item.category} in {item.city}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFavorite(item.placeKey)}
                      >
                        Remove
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="panel-empty">No saved places yet. Tap the heart on hotels, restaurants, or attractions.</p>
                )}
              </div>
            )}

            {activeMenuPanel === "itineraries" && (
              <div className="panel-content">
                <p className="panel-empty">Itineraries will collect selected hotels, restaurants, attractions, and route details into one shareable trip plan.</p>
              </div>
            )}

            {activeMenuPanel === "reviews" && (
              <div className="panel-content">
                {!currentUser ? (
                  <div className="panel-empty-state">
                    <p className="panel-empty">Login to write and view reviews.</p>
                    <button type="button" onClick={() => openLogin("login")}>Login</button>
                  </div>
                ) : (
                  <>
                    <form className="review-form" onSubmit={saveMenuReview}>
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
                          placeholder="Write your HappyJourney review"
                          value={reviewForm.comment}
                          onChange={(event) => setReviewForm({
                            ...reviewForm,
                            comment: event.target.value
                          })}
                        />
                      </label>
                      <button type="submit">Add review</button>
                    </form>

                    {reviews.length > 0 ? (
                      reviews.map((review) => (
                        <article className="review-row" key={review.id}>
                          <strong>{review.placeName} - {review.rating}/5</strong>
                          <p>{review.comment}</p>
                          <span>{review.user} on {review.date}</span>
                        </article>
                      ))
                    ) : (
                      <p className="panel-empty">No reviews yet.</p>
                    )}
                  </>
                )}
              </div>
            )}

            {activeMenuPanel === "profile" && (
              <div className="panel-content profile-card">
                <FaUserCircle />
                <h3>{currentUser?.name || "Guest traveler"}</h3>
                <p>{currentUser?.email || "Login to create your travel profile."}</p>
              </div>
            )}

            {activeMenuPanel === "settings" && (
              <div className="panel-content">
                <button
                  className="panel-action"
                  type="button"
                  onClick={() => {
                    localStorage.removeItem("history");
                    setHistory([]);
                  }}
                >
                  Clear recent journeys
                </button>
                <p className="panel-empty">More settings will be connected after accounts are added.</p>
              </div>
            )}

            {activeMenuPanel === "contact" && (
              <div className="panel-content">
                <p><strong>Email:</strong> support@happyjourney.local</p>
                <p><strong>Purpose:</strong> Help with trip planning, saved journeys, and account support.</p>
              </div>
            )}
          </section>
        </div>
      )}

      <div className="overlay">
        <nav className="navbar">
          <button
            className="brand-menu-btn"
            type="button"
            onClick={() => setShowMenu(true)}
          >
            <FaBars />
            <span>HappyJourney</span>
          </button>

          <div className="nav-actions">
            {currentUser ? (
              <button
                className="user-chip"
                type="button"
                onClick={() => setShowMenu(true)}
              >
                <FaUserCircle />
                {currentUser.name}
              </button>
            ) : (
              <button
                className="login-btn"
                type="button"
                onClick={() => openLogin("login")}
              >
                Login
              </button>
            )}
          </div>
        </nav>

        <header className="hero-section">
          <h1>Discover Your Perfect Journey</h1>
          <p>Plan with location, budget, food, faith, style, and live map details.</p>

          <div className="search-card">
            <div className="field-wrap">
              <div className="input-group">
                <FaMapMarkerAlt className="input-icon" />
                <input
                  type="text"
                  placeholder="From"
                  value={from}
                  onChange={(event) => {
                    setFrom(event.target.value);
                    fetchSuggestions(event.target.value, "from");
                  }}
                />
              </div>
              {renderSuggestions(fromSuggestions, (value) => {
                setFrom(value);
                setFromSuggestions([]);
              })}
              <button
                className="use-location-btn"
                type="button"
                onClick={() => getCurrentLocation(true)}
              >
                Use current location
              </button>
            </div>

            <div className="field-wrap">
              <div className="input-group">
                <FaPlaneDeparture className="input-icon" />
                <input
                  type="text"
                  placeholder="To"
                  value={to}
                  onChange={(event) => {
                    setTo(event.target.value);
                    fetchSuggestions(event.target.value, "to");
                  }}
                />
              </div>
              {renderSuggestions(toSuggestions, (value) => {
                setTo(value);
                setToSuggestions([]);
              })}
            </div>

            <div className="field-wrap">
              <div className="input-group">
                <FaCar className="input-icon" />
                <input
                  type="number"
                  placeholder="Budget"
                  value={budget}
                  onChange={(event) => setBudget(event.target.value)}
                />
              </div>
            </div>

            <div className="field-wrap">
              <div className="input-group select-group">
                <FaRoute className="input-icon" />
                <select
                  value={mode}
                  onChange={(event) => setMode(event.target.value)}
                >
                  <option value="car">Car</option>
                  <option value="bike">Bike</option>
                  <option value="bus">Bus</option>
                  <option value="train">Train</option>
                  <option value="flight">Flight</option>
                </select>
              </div>
            </div>
          </div>
        </header>

        <section className="preferences-section">
          <div className="section-heading">
            <span>Smart filters</span>
            <h2>Travel Preferences</h2>
          </div>

          <div className="preferences-grid">
            <label>
              Attraction Type
              <select
                value={preferences.attraction}
                onChange={(event) => updatePreference("attraction", event.target.value)}
              >
                <option value="">Any attraction</option>
                <option value="food">Food</option>
                <option value="nature">Nature</option>
                <option value="history">History</option>
                <option value="adventure">Adventure</option>
              </select>
            </label>

            <label>
              Food Preference
              <select
                value={preferences.foodPreference}
                onChange={(event) => updatePreference("foodPreference", event.target.value)}
              >
                <option value="">Any food</option>
                <option value="veg">Veg</option>
                <option value="nonveg">Non-Veg</option>
                <option value="both">Both</option>
              </select>
            </label>

            <label>
              Travel Style
              <select
                value={preferences.travelStyle}
                onChange={(event) => updatePreference("travelStyle", event.target.value)}
              >
                <option value="">Any style</option>
                <option value="budget">Budget</option>
                <option value="balanced">Balanced</option>
                <option value="luxury">Luxury</option>
              </select>
            </label>

            <label>
              Religion
              <select
                value={preferences.religion}
                onChange={(event) => updatePreference("religion", event.target.value)}
              >
                <option value="">No religious filter</option>
                <option value="hindu">Hindu</option>
                <option value="muslim">Muslim</option>
                <option value="christian">Christian</option>
                <option value="sikh">Sikh</option>
                <option value="buddhist">Buddhist</option>
              </select>
            </label>
          </div>

          <button
            className="main-plan-btn"
            type="button"
            onClick={planTrip}
            disabled={loading}
          >
            {loading ? "Planning Your Journey..." : "Plan Smart Journey"}
          </button>

          {error && (
            <p className="form-error">{error}</p>
          )}
        </section>

        {currentUser && history.length > 0 && (
          <section className="history-strip">
            <span>Recent journeys</span>
            {history.map((trip, index) => (
              <button
                key={`${trip.from}-${trip.to}-${index}`}
                type="button"
                onClick={() => {
                  setFrom(trip.from);
                  setTo(trip.to);
                  setBudget(trip.budget || "");
                }}
              >
                {trip.from.split(",")[0]} to {trip.to.split(",")[0]}
              </button>
            ))}
          </section>
        )}
      </div>

      {showCategoryModal && (
        <CategoryModal
          onClose={() => setShowCategoryModal(false)}
          onSelect={selectCategory}
        />
      )}
    </div>
  );
}

export default HomePage;
