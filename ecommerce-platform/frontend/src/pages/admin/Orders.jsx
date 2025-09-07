import React, { useState } from 'react';
import LoadingSpinner from '../../ui/LoadingSpinner';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
        <div className="flex space-x-2">
          <select className="border border-gray-300 rounded-md px-3 py-2">
            <option>All Orders</option>
            <option>Pending</option>
            <option>Processing</option>
            <option>Shipped</option>
            <option>Delivered</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner size="lg" className="min-h-96" />
      ) : (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Orders</h2>
          </div>
          <div className="p-6">
            <p className="text-gray-600">Order management interface will be implemented here.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
