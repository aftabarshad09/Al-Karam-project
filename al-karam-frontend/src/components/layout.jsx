import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../components/pages/ShopContext';
import './layout.css';
import Footer from './pages/Footer';
import logo from '../asserts/alkaram-logo-white.png';

const Layout = () => {
  const [showSidebar, setShowSidebar] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [hoveredNavCategory, setHoveredNavCategory] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const sidebarRef = useRef(null);
  const navRef = useRef(null);
  const searchRef = useRef(null);

  const { user: currentUser } = useAuth();
  const { cart = [], wishlist = [] } = useShop() || {};

  const cartCount = cart.reduce((total, item) => total + (item.quantity || 1), 0);
  const wishlistCount = wishlist.length;

  // 🔍 Search keywords
  const searchKeywords = [
    'Beauty Products', 'Skincare', 'Makeup', 'Hair Care', 'Fragrances',
    'Face Serum', 'Moisturizer', 'Shampoo', 'Loreal', 'Nivea', 'Pantene',
    'Baby Diapers', 'Baby Food', 'Baby Care', 'Pampers', 'Gerber',
    'Laundry Detergent', 'Cleaning Supplies', 'Dishwashing Liquid',
    'Ariel', 'Dawn', 'Household Items',
    'Electronic Appliances', 'Blender', 'Electric Kettle', 'Kitchen Appliances',
    'Panasonic', 'PEL', 'Headphones', 'Power Bank',
    'Mobile Accessories', 'Wireless Headphones', 'Chargers', 'Sony', 'Anker',
    'Stationary', 'Pens', 'Notebooks', 'Office Supplies', 'Dollar', 'Click',
    'Crockery', 'Dinner Sets', 'Glassware', 'Ceramic', 'Melamine', 'Borosil',
    'Toys', 'Building Blocks', 'Remote Control Car', 'Lego', 'Hot Wheels'
  ];

  // 🔍 Search Handling
  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setShowSuggestions(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const generateSuggestions = (query) => {
    if (!query.trim()) {
      setSearchSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const queryLower = query.toLowerCase();
    const suggestions = searchKeywords
      .filter(keyword => keyword.toLowerCase().includes(queryLower))
      .slice(0, 5);
    setSearchSuggestions(suggestions);
    setShowSuggestions(suggestions.length > 0);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    generateSuggestions(value);
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion);
    navigate(`/search?q=${encodeURIComponent(suggestion)}`);
    setShowSuggestions(false);
  };

  // 👤 Account
  const handleAccountClick = (e) => {
    e.preventDefault();
    navigate(currentUser ? '/profile' : '/login');
  };

  // 📦 Categories
  const categories = [
    {
      name: 'Beauty & Personal Care',
      icon: 'fas fa-spa',
      subcategories: ['Skincare', 'Makeup', 'Hair Care', 'Fragrances', 'Bath & Body', 'Men\'s Grooming', 'Beauty Tools']
    },
    {
      name: 'Baby Products',
      icon: 'fas fa-baby',
      subcategories: ['Diapers', 'Baby Food', 'Baby Care', 'Nursing & Feeding', 'Baby Gear', 'Toys', 'Clothing']
    },
    {
      name: 'Cleaning & Households',
      icon: 'fas fa-broom',
      subcategories: ['Laundry', 'Dishwashing', 'All-Purpose Cleaners', 'Air Fresheners', 'Pest Control', 'Paper Products', 'Storage']
    },
    {
      name: 'Electronic Appliances',
      icon: 'fas fa-plug',
      subcategories: ['Kitchen Appliances', 'Home Entertainment', 'Computers', 'Mobile Devices', 'Audio Equipment', 'Cameras', 'Gaming']
    },
    {
      name: 'Accessories (Mobiles)',
      icon: 'fas fa-mobile-alt',
      subcategories: ['Phone Cases', 'Screen Protectors', 'Chargers', 'Headphones', 'Power Banks', 'Cables', 'Holders']
    },
    {
      name: 'Decor',
      icon: 'fas fa-couch',
      subcategories: ['Wall Art', 'Lighting', 'Rugs', 'Curtains', 'Vases', 'Mirrors', 'Clocks']
    },
    {
      name: 'Stationary',
      icon: 'fas fa-pencil-alt',
      subcategories: ['Pens & Pencils', 'Notebooks', 'Office Supplies', 'Art Materials', 'School Supplies', 'Calendars', 'Files & Folders']
    },
    {
      name: 'Crockery',
      icon: 'fas fa-utensils',
      subcategories: ['Dinner Sets', 'Mugs & Cups', 'Glassware', 'Serveware', 'Cutlery', 'Kitchen Tools', 'Bakeware']
    },
    {
      name: 'Toys',
      icon: 'fas fa-gamepad',
      subcategories: ['Educational Toys', 'Outdoor Toys', 'Board Games', 'Dolls & Action Figures', 'Puzzles', 'Building Sets', 'Soft Toys']
    }
  ];

  // 🧭 Navigation Categories
  const navigationCategories = [
    { name: "Today's Deals", subcategories: ['Flash Sales', 'Bundle Deals'] },
    { name: "Accessories", subcategories: ['Mobile Accessories', 'Laptop Accessories', 'Audio Gear', 'Wearables', 'Charging Solutions'] },
    { name: "Cleaning & Households", subcategories: ['Detergents', 'Cleaning Tools', 'Home Care', 'Organizers', 'Disinfectants'] },
    { name: "Personal Care", subcategories: ['Grooming', 'Hair Care', 'Oral Care', 'Skin Care', 'Fragrances'] },
    { name: "Stationary", subcategories: ['Office Supplies', 'Writing Instruments', 'Art Materials', 'School Items', 'Paper Products'] },
    { name: "Electronic Appliances", subcategories: ['Kitchen Appliances', 'Home Entertainment', 'Computers', 'Smart Home', 'Gaming'] }
  ];

  // 📱 Responsive check
  useEffect(() => {
    const checkScreenSize = () => setIsMobile(window.innerWidth <= 768);
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // 🧩 Handlers
  const toggleSidebar = () => {
    setShowSidebar(prev => !prev);
    setHoveredCategory(null);
    setActiveCategory(null);
  };

  const handleCategoryHover = (categoryName) => {
    if (!isMobile) setHoveredCategory(categoryName);
  };

  const handleNavCategoryHover = (categoryName) => {
    if (!isMobile) setHoveredNavCategory(categoryName);
  };

  const handleNavCategoryLeave = () => setHoveredNavCategory(null);

  const handleCategoryClick = (category) => {
    if (isMobile) {
      setActiveCategory(activeCategory === category.name ? null : category.name);
    } else {
      navigate(`/category/${category.name.toLowerCase().replace(/ /g, '-')}`);
      setShowSidebar(false);
    }
  };

  const handleSubcategoryClick = (subcategory, category) => {
    navigate(`/category/${category.name.toLowerCase().replace(/ /g, '-')}/${subcategory.toLowerCase().replace(/ /g, '-')}`);
    setShowSidebar(false);
    setHoveredCategory(null);
    setActiveCategory(null);
  };

  const handleNavSubcategoryClick = (subcategory, category) => {
    navigate(`/category/${category.name.toLowerCase().replace(/ /g, '-')}/${subcategory.toLowerCase().replace(/ /g, '-')}`);
    setHoveredNavCategory(null);
  };

  const handleNavCategoryClick = (categoryName) => {
    navigate(`/category/${categoryName.toLowerCase().replace(/ /g, '-')}`);
  };

  const openLocationMap = () => {
    window.open('https://maps.google.com/?q=Al-Karam+Departmental+Store', '_blank');
  };

  // 🧠 Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSidebar && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        setShowSidebar(false);
      }
      if (hoveredNavCategory && navRef.current && !navRef.current.contains(event.target)) {
        setHoveredNavCategory(null);
      }
      if (showSuggestions && searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSidebar, hoveredNavCategory, showSuggestions]);

  return (
    <div className="header">
      {/* 🔹 Upper Header */}
      <header className="upper-header">
        <div className="header-container">
          {/* Logo */}
          <div className="logo-section">
            <Link to="/" className="logo-link">
              <div className="logo-placeholder">
                <img src={logo} alt="Al-Karam Store" />
              </div>
              <div className="store-name">
                <h1>Al-Karam</h1>
                <span>Departmental Store</span>
              </div>
            </Link>
          </div>

          {/* Location */}
          {!isMobile && (
            <div className="location-section" onClick={openLocationMap}>
              <i className="fas fa-map-marker-alt"></i>
              <span>Locate us on map</span>
            </div>
          )}

          {/* Search */}
          <div className="search-section" ref={searchRef}>
            <div className="search-container">
              <input
                type="text"
                placeholder="Search products, brands, categories..."
                className="search-input"
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyPress={handleKeyPress}
                onFocus={() => searchQuery && generateSuggestions(searchQuery)}
              />
              <button className="search-button" onClick={handleSearch}>
                <i className="fas fa-search"></i>
              </button>

              {showSuggestions && (
                <div className="search-suggestions">
                  {searchSuggestions.map((suggestion, i) => (
                    <div
                      key={i}
                      className="suggestion-item"
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      <i className="fas fa-search"></i>
                      <span>{suggestion}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* User Actions */}
          <div className="user-actions">
            <a href="#" className="action-item" onClick={handleAccountClick}>
              <i className="fas fa-user"></i>
              {!isMobile && <span>{currentUser ? 'Account' : 'Login'}</span>}
            </a>

            <Link to="/wishlist" className="action-item">
              <i className="fas fa-heart"></i>
              {!isMobile && <span>Wishlist</span>}
              {wishlistCount > 0 && <span className="badge">{wishlistCount}</span>}
            </Link>

            <Link to="/cart" className="action-item">
              <i className="fas fa-shopping-cart"></i>
              {!isMobile && <span>Cart</span>}
              {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </Link>

            {isMobile && (
              <button className="mobile-menu-btn" onClick={toggleSidebar}>
                <i className="fas fa-bars"></i>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 🔹 Lower Header */}
      {!isMobile && (
        <header className="lower-header" ref={navRef}>
          <div className="header-container">
            <div className="categories-toggle">
              <button className="menu-button" onClick={toggleSidebar}>
                <i className="fas fa-bars"></i>
                <span>All Categories</span>
              </button>
            </div>

            <nav className="navigation">
              {navigationCategories.map((category, index) => (
                <div
                  key={index}
                  className="nav-category"
                  onMouseEnter={() => handleNavCategoryHover(category.name)}
                  onMouseLeave={handleNavCategoryLeave}
                >
                  <button
                    className="nav-link"
                    onClick={() => handleNavCategoryClick(category.name)}
                  >
                    {category.name}
                  </button>

                  {hoveredNavCategory === category.name && (
                    <div className="nav-subcategories">
                      {category.subcategories.map((subcategory, subIndex) => (
                        <button
                          key={subIndex}
                          className="nav-subcategory-link"
                          onClick={() => handleNavSubcategoryClick(subcategory, category)}
                        >
                          {subcategory}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>
        </header>
      )}

      {/* 🔹 Sidebar */}
      {showSidebar && (
        <div className="sidebar-overlay">
          <div className="sidebar" ref={sidebarRef}>
            <div className="sidebar-header">
              <h3>{isMobile ? 'Menu' : 'All Categories'}</h3>
              <button className="close-button" onClick={toggleSidebar}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            {/* Mobile Nav */}
            {isMobile && (
              <div className="mobile-nav-links">
                {navigationCategories.map((category, index) => (
                  <button
                    key={index}
                    className="mobile-nav-link"
                    onClick={() => {
                      handleNavCategoryClick(category.name);
                      toggleSidebar();
                    }}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            )}

            {/* Categories */}
            <div className="categories-list">
              {categories.map((category, index) => (
                <div
                  key={index}
                  className={`category-item ${activeCategory === category.name ? 'active' : ''}`}
                  onMouseEnter={() => handleCategoryHover(category.name)}
                  onClick={() => handleCategoryClick(category)}
                >
                  <i className={category.icon}></i>
                  <span>{category.name}</span>
                  <i className={`fas fa-chevron-${activeCategory === category.name ? 'down' : 'right'}`}></i>

                  {isMobile && activeCategory === category.name && (
                    <div className="mobile-subcategories">
                      {category.subcategories.map((subcategory, subIndex) => (
                        <div
                          key={subIndex}
                          className="subcategory-item"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSubcategoryClick(subcategory, category);
                          }}
                        >
                          {subcategory}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Desktop Subcategories */}
          {!isMobile && hoveredCategory && (
            <div className="subcategories-panel">
              <div className="subcategories-header">
                <h4>{hoveredCategory}</h4>
              </div>
              <div className="subcategories-list">
                {categories
                  .find(cat => cat.name === hoveredCategory)
                  ?.subcategories.map((subcategory, index) => (
                    <div
                      key={index}
                      className="subcategory-item"
                      onClick={() => handleSubcategoryClick(
                        subcategory,
                        categories.find(cat => cat.name === hoveredCategory)
                      )}
                    >
                      {subcategory}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Content */}
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
