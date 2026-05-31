import React from "react";
import {
  FaHotel,
  FaMountain,
  FaTimes,
  FaUtensils
} from "react-icons/fa";

function CategoryModal({
  onClose,
  onSelect
}) {
  const categories = [
    {
      type: "hotels",
      title: "Hotels",
      description: "Stay options matched to budget and travel style.",
      icon: <FaHotel />
    },
    {
      type: "attractions",
      title: "Attractions",
      description: "Places selected from your interests and destination.",
      icon: <FaMountain />
    },
    {
      type: "restaurants",
      title: "Restaurants",
      description: "Food spots filtered by your food preference.",
      icon: <FaUtensils />
    }
  ];

  return (
    <div className="category-modal-backdrop">
      <div className="category-modal">
        <button
          className="modal-close-btn"
          type="button"
          onClick={onClose}
          aria-label="Close"
        >
          <FaTimes />
        </button>

        <div className="modal-heading">
          <span>Plan ready</span>
          <h2>Choose what you want to see first</h2>
        </div>

        <div className="modal-category-grid">
          {categories.map((category) => (
            <button
              className="modal-category-card"
              key={category.type}
              type="button"
              onClick={() => onSelect(category.type)}
            >
              <span className="modal-category-icon">
                {category.icon}
              </span>
              <strong>
                {category.title}
              </strong>
              <small>
                {category.description}
              </small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CategoryModal;
