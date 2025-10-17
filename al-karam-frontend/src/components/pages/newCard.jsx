// src/components/pages/newCard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from './ShopContext';
import '../style/newCard.css';

const NewProductCard = ({ product }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const navigate = useNavigate();
  const { addToCart, toggleWishlist } = useShop();

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product);
  };

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
    toggleWishlist(product);
  };

  const handleProductClick = () => {
    navigate('/product-detail', { 
      state: { product } 
    });
  };

  const discount = product.specialPrice 
    ? Math.round(((product.price - product.specialPrice) / product.price) * 100)
    : 0;

  return (
    <div className="new-card" onClick={handleProductClick}>
      <div className="new-card-image">
        <img 
          src={product.image} 
          alt={product.name}
          className="new-card-img"
          onError={(e) => {
            e.target.src = `https://via.placeholder.com/300x300/667eea/ffffff?text=${product.name}`;
          }}
        />
        
        {/* Wishlist Button */}
        <button 
          className={`new-wishlist-btn ${isWishlisted ? 'new-wishlist-active' : ''}`}
          onClick={handleWishlistClick}
        >
          <i className={`fas ${isWishlisted ? 'fa-heart' : 'fa-heart'}`}></i>
        </button>

        {/* Discount Badge */}
        {discount > 0 && (
          <span className="new-discount-badge">-{discount}%</span>
        )}
      </div>

      <div className="new-card-content">
        <div className="new-card-brand">{product.brand}</div>
        <h3 className="new-card-name">{product.name}</h3>

        <div className="new-card-price">
          {product.specialPrice ? (
            <div className="new-price-discount">
              <span className="new-special-price">PKR {product.specialPrice.toLocaleString()}</span>
              <span className="new-original-price">PKR {product.price.toLocaleString()}</span>
            </div>
          ) : (
            <span className="new-regular-price">PKR {product.price.toLocaleString()}</span>
          )}
        </div>

        <button 
          className="new-cart-btn"
          onClick={handleAddToCart}
        >
          <i className="fas fa-plus"></i>
          <i className="fas fa-shopping-cart"></i>
        </button>
      </div>
    </div>
  );
};

export default NewProductCard;