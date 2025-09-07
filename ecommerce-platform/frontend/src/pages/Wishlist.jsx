import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { api } from '../services/api';
import LoadingSpinner from '../ui/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import {
  HeartIcon,
  ShoppingCartIcon,
  TrashIcon,
  ShareIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';

const Wishlist = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users/me/wishlist');
      setWishlistItems(response.data.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching wishlist:', err);
      setError('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId) => {
    setActionLoading(prev => ({ ...prev, [productId]: true }));
    try {
      await api.delete(`/users/me/wishlist/${productId}`);
      setWishlistItems(prev => prev.filter(item => item.product.id !== productId));
    } catch (err) {
      console.error('Error removing from wishlist:', err);
      setError('Failed to remove item from wishlist');
    } finally {
      setActionLoading(prev => ({ ...prev, [productId]: false }));
    }
  };

  const handleAddToCart = async (product) => {
    setActionLoading(prev => ({ ...prev, [`cart_${product.id}`]: true }));
    try {
      await addToCart(product, 1);
      // Optionally remove from wishlist after adding to cart
      await removeFromWishlist(product.id);
    } catch (err) {
      console.error('Error adding to cart:', err);
    } finally {
      setActionLoading(prev => ({ ...prev, [`cart_${product.id}`]: false }));
    }
  };

  const handleMoveAllToCart = async () => {
    const confirmMove = window.confirm('Move all items to cart? This will remove them from your wishlist.');
    if (!confirmMove) return;

    setLoading(true);
    try {
      for (const item of wishlistItems) {
        await addToCart(item.product, 1);
        await api.delete(`/users/me/wishlist/${item.product.id}`);
      }
      setWishlistItems([]);
    } catch (err) {
      console.error('Error moving items to cart:', err);
      setError('Failed to move items to cart');
    } finally {
      setLoading(false);
    }
  };

  const handleClearWishlist = async () => {
    const confirmClear = window.confirm('Are you sure you want to clear your entire wishlist?');
    if (!confirmClear) return;

    setLoading(true);
    try {
      await api.delete('/users/me/wishlist');
      setWishlistItems([]);
    } catch (err) {
      console.error('Error clearing wishlist:', err);
      setError('Failed to clear wishlist');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  if (loading && wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <HeartIconSolid className="h-8 w-8 text-red-500" />
                My Wishlist
              </h1>
              <p className="text-gray-600 mt-2">
                {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved for later
              </p>
            </div>
            
            {wishlistItems.length > 0 && (
              <div className="flex items-center gap-4">
                <button
                  onClick={handleMoveAllToCart}
                  disabled={loading}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                >
                  <ShoppingCartIcon className="h-4 w-4" />
                  Move All to Cart
                </button>
                <button
                  onClick={handleClearWishlist}
                  disabled={loading}
                  className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors flex items-center gap-2"
                >
                  <TrashIcon className="h-4 w-4" />
                  Clear All
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Wishlist Content */}
        {wishlistItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <HeartIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-500 mb-6">
              Save items you love to your wishlist for easy access later
            </p>
            <Link
              to="/products"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
            >
              <ShoppingCartIcon className="h-5 w-5" />
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Grid View */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {wishlistItems.map((item) => {
                const product = item.product;
                return (
                  <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden group hover:shadow-md transition-shadow">
                    <div className="relative">
                      <Link to={`/products/${product.id}`}>
                        <img
                          src={product.images?.[0]?.url || '/api/placeholder/300/300'}
                          alt={product.name}
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </Link>
                      
                      {/* Wishlist Actions */}
                      <div className="absolute top-2 right-2 flex flex-col gap-2">
                        <button
                          onClick={() => removeFromWishlist(product.id)}
                          disabled={actionLoading[product.id]}
                          className="bg-white bg-opacity-90 hover:bg-opacity-100 p-2 rounded-full shadow-sm transition-all"
                        >
                          {actionLoading[product.id] ? (
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-red-500 border-t-transparent" />
                          ) : (
                            <HeartIconSolid className="h-5 w-5 text-red-500" />
                          )}
                        </button>
                        
                        <button className="bg-white bg-opacity-90 hover:bg-opacity-100 p-2 rounded-full shadow-sm transition-all">
                          <ShareIcon className="h-5 w-5 text-gray-600" />
                        </button>
                      </div>

                      {/* Stock Status */}
                      {product.stock_quantity === 0 && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                          <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4">
                      <Link to={`/products/${product.id}`} className="block mb-2">
                        <h3 className="font-medium text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {product.description}
                      </p>
                      
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-gray-900">
                            {formatPrice(product.price)}
                          </span>
                          {product.original_price && product.original_price > product.price && (
                            <span className="text-sm text-gray-500 line-through">
                              {formatPrice(product.original_price)}
                            </span>
                          )}
                        </div>
                        
                        {product.average_rating > 0 && (
                          <div className="flex items-center">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <StarIcon
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < Math.floor(product.average_rating)
                                      ? 'text-yellow-400 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-600 ml-1">
                              ({product.review_count})
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={product.stock_quantity === 0 || actionLoading[`cart_${product.id}`]}
                          className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                        >
                          {actionLoading[`cart_${product.id}`] ? (
                            <LoadingSpinner size="small" />
                          ) : (
                            <ShoppingCartIcon className="h-4 w-4" />
                          )}
                          {product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                        
                        <button
                          onClick={() => removeFromWishlist(product.id)}
                          disabled={actionLoading[product.id]}
                          className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <TrashIcon className="h-4 w-4 text-gray-600" />
                        </button>
                      </div>
                    </div>
                    
                    {/* Added Date */}
                    <div className="px-4 pb-4">
                      <p className="text-xs text-gray-500">
                        Added {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Wishlist Stats */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Wishlist Summary</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{wishlistItems.length}</p>
                  <p className="text-gray-600">Total Items</p>
                </div>
                
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {wishlistItems.filter(item => item.product.stock_quantity > 0).length}
                  </p>
                  <p className="text-gray-600">In Stock</p>
                </div>
                
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {formatPrice(
                      wishlistItems.reduce((total, item) => total + item.product.price, 0)
                    )}
                  </p>
                  <p className="text-gray-600">Total Value</p>
                </div>
              </div>
            </div>

            {/* Share Wishlist */}
            <div className="bg-blue-50 rounded-lg border border-blue-200 p-6 text-center">
              <ShareIcon className="h-8 w-8 text-blue-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Share Your Wishlist</h3>
              <p className="text-blue-700 mb-4">
                Let your friends and family know what you're wishing for!
              </p>
              <button className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                Generate Shareable Link
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
