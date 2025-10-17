import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../style/scroll1.css';

import image from '../../asserts/scroll/image.png'
import image1 from '../../asserts/scroll/image1.png'
import image2 from '../../asserts/scroll/image2.png'
import image3 from '../../asserts/scroll/image3.png'
import image4 from '../../asserts/scroll/image4.png'
import image5 from '../../asserts/scroll/image5.png'

const CategoryScroll = () => {
    const navigate = useNavigate();

    // Category data with imported images - updated routes to use query parameters
    const categories = [
        {
            id: 1,
            name: "Cleaning & Household",
            image: image,
            category: "Cleaning & Households" // Match your product category names
        },
        {
            id: 2,
            name: "Small Electric Appliances",
            image: image1,
            category: "Electronic Appliances" // Match your product category names
        },
        {
            id: 3,
            name: "Stationary",
            image: image2,
            category: "Stationary" // Match your product category names
        },
        {
            id: 4,
            name: "Crockary",
            image: image3,
            category: "Crockery" // Match your product category names
        },
        {
            id: 5,
            name: "Personal Beauty Care",
            image: image4,
            category: "Beauty & Personal Care" // Match your product category names
        },
        {
            id: 6,
            name: "Toys",
            image: image5,
            category: "Toys" // Match your product category names
        }
    ];

    const scrollLeft = () => {
        const container = document.querySelector('.categories-scroll-container');
        container.scrollBy({ left: -300, behavior: 'smooth' });
    };

    const scrollRight = () => {
        const container = document.querySelector('.categories-scroll-container');
        container.scrollBy({ left: 300, behavior: 'smooth' });
    };

    const handleCategoryClick = (category) => {
        // Navigate to products page with category filter
        navigate(`/products?category=${encodeURIComponent(category.toLowerCase())}`);
    };

    return (
        <div className="category-scroll-section">
            <h2 className="section-heading">Shop By Category</h2>
            
            <div className="categories-scroll-wrapper">
                <button 
                    className="scroll-btn scroll-btn-left"
                    onClick={scrollLeft}
                >
                    <i className="fas fa-chevron-left"></i>
                </button>

                <div className="categories-scroll-container">
                    {categories.map((category) => (
                        <div 
                            key={category.id}
                            className="category-card"
                            onClick={() => handleCategoryClick(category.category)}
                        >
                            <div className="category-image">
                                <img 
                                    src={category.image} 
                                    alt={category.name}
                                />
                            </div>
                            <div className="category-name">
                                {category.name}
                            </div>
                        </div>
                    ))}
                </div>

                <button 
                    className="scroll-btn scroll-btn-right"
                    onClick={scrollRight}
                >
                    <i className="fas fa-chevron-right"></i>
                </button>
            </div>
        </div>
    );
};

export default CategoryScroll;