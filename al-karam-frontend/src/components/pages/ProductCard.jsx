import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from './ShopContext';
import '../style/productcard.css';

const ProductCard = ({ product, onAddToCart, onAddToWishlist }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist } = useShop();

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product);
    if (onAddToCart) {
      onAddToCart(product.id);
    }
  };

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
    if (onAddToWishlist) {
      onAddToWishlist(product.id, !isWishlisted);
    }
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
    <div className="pc-card-container" onClick={handleProductClick}>
      <div className="pc-image-wrapper">
        <img 
          src={product.image} 
          alt={product.name}
          className="pc-main-image"
          onError={(e) => {
            e.target.src = `https://via.placeholder.com/300x300/667eea/ffffff?text=${product.name}`;
          }}
        />
        {discount > 0 && (
          <span className="pc-discount-tag">-{discount}%</span>
        )}
        <button 
          className={`pc-wishlist-button ${isWishlisted ? 'pc-wishlist-active' : ''}`}
          onClick={handleWishlistClick}
        >
          <i className={`fas ${isWishlisted ? 'fa-heart' : 'fa-heart'}`}></i>
        </button>
      </div>

      <div className="pc-content-area">
        <h6 className="pc-brand-text">{product.brand}</h6>
        <h5 className="pc-product-title">{product.name}</h5>
        
        <div className="pc-price-section">
         <div>
           {product.specialPrice ? (
            <div className="pc-price-with-discount">
              <h4 className="pc-sale-price">PKR {product.specialPrice.toLocaleString()}</h4>
              <h6 className="pc-original-price">PKR {product.price.toLocaleString()}</h6>
            </div>
          ) : (
            <h4 className="pc-regular-price">PKR {product.price.toLocaleString()}</h4>
          )}
         </div>
          <button className="pc-cart-button" onClick={handleAddToCart}>
            <i className="fas fa-plus"></i>
            <i className="fas fa-shopping-cart"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;