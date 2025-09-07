import React, { useState } from 'react';
import LoadingSpinner from '../../ui/LoadingSpinner';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">
          Add New Product
        </button>
      </div>

      {loading ? (
        <LoadingSpinner size="lg" className="min-h-96" />
      ) : (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">All Products</h2>
          </div>
          <div className="p-6">
            <p className="text-gray-600">Product management interface will be implemented here.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
