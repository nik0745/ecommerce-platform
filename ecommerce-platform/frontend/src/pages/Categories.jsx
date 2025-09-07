import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import LoadingSpinner from '../ui/LoadingSpinner';
import {
  ChevronRightIcon,
  TagIcon,
  FireIcon,
  SparklesIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [featuredCategories, setFeaturedCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await api.get('/categories');
      const data = response.data.data || [];
      setCategories(data);
      setFeaturedCategories(data.filter(cat => cat.is_featured).slice(0, 6));
      setError('');
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (categoryName) => {
    const iconMap = {
      'Electronics': '📱',
      'Fashion': '👕',
      'Home & Garden': '🏠',
      'Sports': '⚽',
      'Books': '📚',
      'Beauty': '💄',
      'Toys': '🧸',
      'Automotive': '🚗',
      'Health': '🏥',
      'Jewelry': '💎'
    };
    return iconMap[categoryName] || '📦';
  };

  const getGradientClass = (index) => {
    const gradients = [
      'from-blue-500 to-purple-600',
      'from-purple-500 to-pink-600',
      'from-green-500 to-blue-600',
      'from-yellow-500 to-red-600',
      'from-indigo-500 to-purple-600',
      'from-pink-500 to-rose-600'
    ];
    return gradients[index % gradients.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Shop by Category</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover thousands of products organized in categories that make shopping easy and enjoyable
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Featured Categories */}
        {featuredCategories.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <FireIcon className="h-6 w-6 text-orange-500" />
              <h2 className="text-2xl font-bold text-gray-900">Featured Categories</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCategories.map((category, index) => (
                <Link
                  key={category.id}
                  to={`/products?category=${category.id}`}
                  className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className={`bg-gradient-to-br ${getGradientClass(index)} p-8 text-white relative`}>
                    <div className="absolute top-4 right-4 text-4xl opacity-20">
                      {getCategoryIcon(category.name)}
                    </div>
                    
                    <div className="relative z-10">
                      <div className="text-3xl mb-3">{getCategoryIcon(category.name)}</div>
                      <h3 className="text-xl font-bold mb-2">{category.name}</h3>
                      <p className="text-white text-opacity-90 text-sm mb-4 line-clamp-2">
                        {category.description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          {category.product_count || 0} products
                        </span>
                        <ChevronRightIcon className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* All Categories */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-6">
            <TagIcon className="h-6 w-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">All Categories</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="group bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-300 hover:border-blue-300"
              >
                <div className="text-center">
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                    {getCategoryIcon(category.name)}
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {category.name}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {category.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      {category.product_count || 0} products
                    </span>
                    <ChevronRightIcon className="h-4 w-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Category Benefits */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center mb-8">
            <SparklesIcon className="h-8 w-8 text-blue-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Why Shop by Category?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our organized categories help you discover products more efficiently and find exactly what you need
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MagnifyingGlassIcon className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Easy Discovery</h3>
              <p className="text-gray-600">
                Find products quickly by browsing organized categories instead of endless scrolling
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TagIcon className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Better Filtering</h3>
              <p className="text-gray-600">
                Each category has specialized filters to help you narrow down your choices effectively
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <SparklesIcon className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Curated Selection</h3>
              <p className="text-gray-600">
                Our categories feature carefully curated products from trusted brands and sellers
              </p>
            </div>
          </div>
        </div>

        {/* Popular Categories Stats */}
        <div className="mt-12 bg-gradient-to-r from-gray-900 to-gray-700 rounded-lg p-8 text-white">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-4">Categories by the Numbers</h2>
            <p className="text-gray-300">See what makes our categories popular with customers</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-400 mb-2">{categories.length}+</p>
              <p className="text-gray-300">Total Categories</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-400 mb-2">
                {categories.reduce((sum, cat) => sum + (cat.product_count || 0), 0).toLocaleString()}+
              </p>
              <p className="text-gray-300">Total Products</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-400 mb-2">100+</p>
              <p className="text-gray-300">Trusted Brands</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-yellow-400 mb-2">24/7</p>
              <p className="text-gray-300">Customer Support</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Categories;
