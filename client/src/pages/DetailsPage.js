import "./HomePage.css";

import React, { useEffect, useState } from "react";

import {
  useLocation,
  useNavigate
} from "react-router-dom";

function DetailsPage() {

  const navigate = useNavigate();

  const location = useLocation();

  const place = location.state;

  const [imageUrl, setImageUrl] = useState("");

  const [loading, setLoading] = useState(true);

  // FETCH REAL IMAGE
  useEffect(() => {

    const fetchImage = async () => {

      try {

        const res = await fetch(
          `https://api.unsplash.com/search/photos?page=1&query=${place?.name}&client_id=${process.env.REACT_APP_UNSPLASH_KEY}`
        );

        const data = await res.json();

        if (
          data.results &&
          data.results.length > 0
        ) {

          setImageUrl(
            data.results[0].urls.regular
          );

        } else {

          setImageUrl(null);

        }

      } catch (err) {

        console.log(err);

        setImageUrl(null);

      } finally {

        setLoading(false);

      }

    };

    fetchImage();

  }, [place]);

  return (

    <div className="details-page">

      <div className="details-overlay">

        <button
          className="back-btn"
          onClick={() => navigate("/")}
        >
          ← Back
        </button>

        <div className="details-card">

          <h1>
            {place?.name}
          </h1>

          {/* LOADING */}
          {loading ? (

            <div
              style={{
                textAlign: "center",
                marginTop: "50px"
              }}
            >
              <h2>
                Loading Beautiful Destination...
              </h2>
            </div>

          ) : imageUrl ? (

            <img
              src={imageUrl}
              alt={place?.name}
              className="details-image"
            />

          ) : (

            <div
              className="details-image"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "rgba(255,255,255,0.1)",
                fontSize: "30px"
              }}
            >
              🖼️ Image Not Available
            </div>

          )}

          <div className="details-info">

            <p>
              ⭐ 4.8 Rating
            </p>

            <p>
              📍 Beautiful destination for travelers
            </p>

            <p>
              🏨 Hotels available nearby
            </p>

            <p>
              🍴 Restaurants & attractions nearby
            </p>

            <p>
              🚗 Smart route planning supported
            </p>

          </div>

        </div>

      </div>

    </div>

  );
}

export default DetailsPage;