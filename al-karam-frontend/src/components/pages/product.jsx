// src/components/pages/Products.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useShop } from './ShopContext';
import NewProductCard from './newCard';
import { mockProducts, getUniqueCategories, getUniqueBrands } from './mockProducts';
import '../style/product.css';

const Products = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart, addToWishlist } = useShop();

  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 28;

  const [filters, setFilters] = useState({
    brand: 'all',
    category: 'all',
    priceRange: 'all',
    sortBy: 'name-asc'
  });

  // Get URL parameters for category and search
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const category = urlParams.get('category');
    const search = urlParams.get('q');

    if (search) {
      setSearchQuery(search);
    }

    if (category) {
      setFilters(prev => ({
        ...prev,
        category: category
      }));
    }
  }, [location.search]);

  // Apply filters when they change
  useEffect(() => {
    applyFilters();
  }, [filters, searchQuery]);

  const applyFilters = () => {
    setLoading(true);
    
    setTimeout(() => {
      let filtered = [...mockProducts];

      // Apply search filter
      if (searchQuery.trim()) {
        const searchTerm = searchQuery.toLowerCase();
        filtered = filtered.filter(product =>
          product.name.toLowerCase().includes(searchTerm) ||
          product.brand.toLowerCase().includes(searchTerm) ||
          product.category.toLowerCase().includes(searchTerm) ||
          product.description.toLowerCase().includes(searchTerm)
        );
      }

      // Apply category filter
      if (filters.category !== 'all') {
        filtered = filtered.filter(product => 
          product.category.toLowerCase() === filters.category.toLowerCase()
        );
      }

      // Apply brand filter
      if (filters.brand !== 'all') {
        filtered = filtered.filter(product => product.brand === filters.brand);
      }

      // Apply price range filter
      if (filters.priceRange !== 'all') {
        switch (filters.priceRange) {
          case 'under-1000':
            filtered = filtered.filter(product => product.price < 1000);
            break;
          case '1000-3000':
            filtered = filtered.filter(product => product.price >= 1000 && product.price <= 3000);
            break;
          case '3000-5000':
            filtered = filtered.filter(product => product.price > 3000 && product.price <= 5000);
            break;
          case 'above-5000':
            filtered = filtered.filter(product => product.price > 5000);
            break;
          default:
            break;
        }
      }

      // Apply sorting
      switch (filters.sortBy) {
        case 'name-asc':
          filtered.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'name-desc':
          filtered.sort((a, b) => b.name.localeCompare(a.name));
          break;
        case 'price-low-high':
          filtered.sort((a, b) => (a.specialPrice || a.price) - (b.specialPrice || b.price));
          break;
        case 'price-high-low':
          filtered.sort((a, b) => (b.specialPrice || b.price) - (a.specialPrice || a.price));
          break;
        default:
          break;
      }

      setFilteredProducts(filtered);
      setCurrentPage(1);
      setLoading(false);
    }, 300);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      brand: 'all',
      category: 'all',
      priceRange: 'all',
      sortBy: 'name-asc'
    });
    setSearchQuery('');
    navigate('/products');
    setShowFilterDropdown(false);
  };

  // Get unique brands and categories
  const availableBrands = useMemo(() => {
    return ['all', ...getUniqueBrands()].sort();
  }, []);

  const availableCategories = useMemo(() => {
    return ['all', ...getUniqueCategories()].sort();
  }, []);

  // Pagination
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Group products by category for display
  const productsByCategory = useMemo(() => {
    const grouped = {};
    currentProducts.forEach(product => {
      if (!grouped[product.category]) {
        grouped[product.category] = [];
      }
      grouped[product.category].push(product);
    });
    return grouped;
  }, [currentProducts]);

  return (
    <div className="prod-main-page">
      {/* Page Header */}
      <div className="prod-page-header">
        <div className="prod-header-content">
          <h1>Our Products</h1>
          <p>Discover amazing products with great deals</p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="prod-controls-bar">
        <div className="prod-controls-container">
          <div className="prod-controls-left">
            <div className="prod-results-count">
              Showing {filteredProducts.length} products
            </div>
          </div>

          <div className="prod-controls-right">
            <div className="prod-sort-control">
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="prod-sort-select"
              >
                <option value="name-asc">Sort: A to Z</option>
                <option value="name-desc">Sort: Z to A</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
              </select>
            </div>

            {/* Filter Button */}
            <div className="prod-filter-container">
              <button 
                className={`prod-filter-btn ${showFilterDropdown ? 'active' : ''}`}
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              >
                <i className="fas fa-filter"></i>
                Filter
                {Object.values(filters).some(filter => filter !== 'all' && filter !== 'name-asc') && (
                  <span className="prod-active-dot"></span>
                )}
              </button>

              {/* Filter Dropdown */}
              {showFilterDropdown && (
                <div className="prod-filter-dropdown">
                  <div className="prod-filter-header">
                    <h3>Filter Products</h3>
                    <button className="prod-clear-filters" onClick={clearFilters}>
                      Clear All
                    </button>
                  </div>

                  {/* Category Filter */}
                  <div className="prod-filter-group">
                    <h4>Category</h4>
                    <select
                      value={filters.category}
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                      className="prod-filter-select"
                    >
                      {availableCategories.map(category => (
                        <option key={category} value={category}>
                          {category === 'all' ? 'All Categories' : category}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Brand Filter */}
                  <div className="prod-filter-group">
                    <h4>Brand</h4>
                    <select
                      value={filters.brand}
                      onChange={(e) => handleFilterChange('brand', e.target.value)}
                      className="prod-filter-select"
                    >
                      {availableBrands.map(brand => (
                        <option key={brand} value={brand}>
                          {brand === 'all' ? 'All Brands' : brand}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price Range Filter */}
                  <div className="prod-filter-group">
                    <h4>Price Range</h4>
                    <select
                      value={filters.priceRange}
                      onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                      className="prod-filter-select"
                    >
                      <option value="all">All Prices</option>
                      <option value="under-1000">Under PKR 1,000</option>
                      <option value="1000-3000">PKR 1,000 - 3,000</option>
                      <option value="3000-5000">PKR 3,000 - 5,000</option>
                      <option value="above-5000">Above PKR 5,000</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="prod-content-area">
        {loading ? (
          <div className="prod-loading">
            <div className="prod-loading-spinner"></div>
            <p>Loading products...</p>
          </div>
        ) : currentProducts.length > 0 ? (
          <div className="prod-grid-section">
            {/* Display products grouped by category */}
            {Object.entries(productsByCategory).map(([category, products]) => (
              <div key={category} className="prod-category-section">
                <h3 className="prod-category-title">{category}</h3>
                <div className="prod-grid-seven">
                  {products.map(product => (
                    <NewProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}
                </div>
              </div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="prod-pagination">
                <button 
                  className="prod-pagination-btn"
                  disabled={currentPage === 1}
                  onClick={() => paginate(currentPage - 1)}
                >
                  <i className="fas fa-chevron-left"></i> Previous
                </button>
                
                <div className="prod-pagination-numbers">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
                    <button
                      key={number}
                      className={`prod-pagination-number ${currentPage === number ? 'active' : ''}`}
                      onClick={() => paginate(number)}
                    >
                      {number}
                    </button>
                  ))}
                </div>

                <button 
                  className="prod-pagination-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => paginate(currentPage + 1)}
                >
                  Next <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="prod-no-products">
            <i className="fas fa-search"></i>
            <h3>No products found</h3>
            <p>Try adjusting your filters to see more products.</p>
            <button className="prod-clear-btn" onClick={clearFilters}>
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;