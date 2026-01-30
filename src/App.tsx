import React, { useState, useEffect } from 'react';
import './App.css';
import { Product, SortOption } from './types/Product';

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [sortOption, setSortOption] = useState<SortOption>('RECENT');
  const [maxPrice, setMaxPrice] = useState<number>(250);
  const [minPrice, setMinPrice] = useState<number>(90);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    updateProducts();
  }, [products, sortOption, maxPrice]);

  const loadProducts = async (): Promise<void> => {
    try {
      setLoading(true);
      const response = await fetch("https://justinw.uk/shop-api/products");
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const productsData: Product[] = await response.json();
      setProducts(productsData);
      
      // Set price range based on actual products
      if (productsData.length > 0) {
        const prices = productsData.map(p => p.price);
        setMinPrice(Math.min(...prices));
        setMaxPrice(Math.max(...prices));
      }
      
      setError(null);
    } catch (error) {
      console.error('Failed to load products:', error);
      setError('Failed to load products from API. The products will load when deployed online.');
      // Don't set products to empty - let the UI show with no products
    } finally {
      setLoading(false);
    }
  };

  const updateProducts = (): void => {
    let filtered = products.filter(product => product.price <= maxPrice);

    switch(sortOption) {
      case 'RECENT':
        filtered.sort((a, b) => b.timestamp - a.timestamp);
        break;
      case 'PRICE_LOW_HIGH':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'PRICE_HIGH_LOW':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'BRAND_A_Z':
        filtered.sort((a, b) => a.brand.localeCompare(b.brand));
        break;
      case 'BRAND_Z_A':
        filtered.sort((a, b) => b.brand.localeCompare(a.brand));
        break;
      default:
        filtered.sort((a, b) => b.timestamp - a.timestamp);
    }

    setFilteredProducts(filtered);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>): void => {
    setSortOption(e.target.value as SortOption);
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setMaxPrice(parseInt(e.target.value));
  };

  const getMaxProductPrice = (): number => {
    return products.length > 0 ? Math.max(...products.map(p => p.price)) : 250;
  };

  return (
    <div className="App">
      <div className="product-grid-container">
        {/* Show error as a banner, not blocking the entire UI */}
        {error && (
          <div className="error-banner">
            <div className="error-message">{error}</div>
            <button onClick={loadProducts} className="retry-button">
              Retry
            </button>
          </div>
        )}

        {/* Loading indicator */}
        {loading && (
          <div className="loading-banner">
            Loading products from API...
          </div>
        )}

        {/* FILTER CONTROLS - Always show these */}
        <div className="filter-controls">
          <div className="sort-controls">
            <div className="sort-dropdown">
              <label htmlFor="sort-select">SORT BY</label>
              <select 
                id="sort-select" 
                value={sortOption}
                onChange={handleSortChange}
              >
                <option value="RECENT">Recommended</option>
                <option value="RECENT">Recent</option>
                <option value="PRICE_LOW_HIGH">Price (Low To High)</option>
                <option value="PRICE_HIGH_LOW">Price (High To Low)</option>
                <option value="BRAND_A_Z">Brand (A To Z)</option>
                <option value="BRAND_Z_A">Brand (Z To A)</option>
              </select>
            </div>
            
            <div className="radio-sort-options">
              <h4>SORT OPTIONS</h4>
              <div className="radio-group">
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="sort-radio" 
                    value="RECENT" 
                    checked={sortOption === 'RECENT'}
                    onChange={handleSortChange}
                  />
                  <span className="radio-text">Recommended</span>
                </label>
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="sort-radio" 
                    value="RECENT"
                    checked={sortOption === 'RECENT'}
                    onChange={handleSortChange}
                  />
                  <span className="radio-text">Recent</span>
                </label>
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="sort-radio" 
                    value="PRICE_LOW_HIGH"
                    checked={sortOption === 'PRICE_LOW_HIGH'}
                    onChange={handleSortChange}
                  />
                  <span className="radio-text">Price (Low To High)</span>
                </label>
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="sort-radio" 
                    value="PRICE_HIGH_LOW"
                    checked={sortOption === 'PRICE_HIGH_LOW'}
                    onChange={handleSortChange}
                  />
                  <span className="radio-text">Price (High To Low)</span>
                </label>
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="sort-radio" 
                    value="BRAND_A_Z"
                    checked={sortOption === 'BRAND_A_Z'}
                    onChange={handleSortChange}
                  />
                  <span className="radio-text">Brand (A To Z)</span>
                </label>
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="sort-radio" 
                    value="BRAND_Z_A"
                    checked={sortOption === 'BRAND_Z_A'}
                    onChange={handleSortChange}
                  />
                  <span className="radio-text">Brand (Z To A)</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* PRICE FILTER - Always show this */}
        <div className="price-filter">
          <div className="price-range-display">
            <h4>PRICE RANGE: £{minPrice} to £{maxPrice}</h4>
          </div>
          <div className="range-slider">
            <input 
              type="range" 
              id="price-slider" 
              min={minPrice} 
              max={getMaxProductPrice()} 
              value={maxPrice} 
              step="10"
              onChange={handlePriceChange}
            />
          </div>
        </div>

        {/* PRODUCT GRID - Show empty state or products */}
        <div className="product-grid">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Show message when no products are available */}
        {!loading && filteredProducts.length === 0 && (
          <div className="no-products">
            {products.length === 0 
              ? "Products will load automatically when deployed to your domain." 
              : "No products found within the selected price range."
            }
          </div>
        )}
      </div>
    </div>
  );
}

// Product Card Component
interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  return (
    <div className="product-card">
      <div 
        className="product-thumbnail" 
        style={{backgroundImage: `url(${product.image})`}}
      ></div>
      <div className="product-details">
        <h3>{product.name}</h3>
        <p className="brand">Brand: {product.brand}</p>
        <p className="price">Price: £{product.price}</p>
        <p className="date">Listed: {product.date}</p>
      </div>
    </div>
  );
};

export default App;