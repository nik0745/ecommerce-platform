import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import LoadingSpinner from '../ui/LoadingSpinner';
import {
  ArrowLeftIcon,
  TruckIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  CreditCardIcon,
  ShoppingBagIcon,
  MapPinIcon,
  PhoneIcon,
  StarIcon,
  DownloadIcon
} from '@heroicons/react/24/outline';

const OrderDetail = () => {
  const { orderId } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trackingExpanded, setTrackingExpanded] = useState(false);

  const orderStatuses = {
    pending: { label: 'Pending', color: 'yellow', icon: ClockIcon },
    confirmed: { label: 'Confirmed', color: 'blue', icon: CheckCircleIcon },
    processing: { label: 'Processing', color: 'indigo', icon: ShoppingBagIcon },
    shipped: { label: 'Shipped', color: 'purple', icon: TruckIcon },
    delivered: { label: 'Delivered', color: 'green', icon: CheckCircleIcon },
    cancelled: { label: 'Cancelled', color: 'red', icon: XCircleIcon },
    refunded: { label: 'Refunded', color: 'gray', icon: CreditCardIcon }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/orders/${orderId}`);
      setOrder(response.data.data);
      setError('');
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const getStatusColor = (status) => {
    const statusConfig = orderStatuses[status] || orderStatuses.pending;
    const colors = {
      yellow: 'bg-yellow-100 text-yellow-800',
      blue: 'bg-blue-100 text-blue-800',
      indigo: 'bg-indigo-100 text-indigo-800',
      purple: 'bg-purple-100 text-purple-800',
      green: 'bg-green-100 text-green-800',
      red: 'bg-red-100 text-red-800',
      gray: 'bg-gray-100 text-gray-800'
    };
    return colors[statusConfig.color];
  };

  const canCancelOrder = (order) => {
    return ['pending', 'confirmed'].includes(order.status);
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      await api.patch(`/orders/${orderId}/cancel`);
      await fetchOrderDetails();
    } catch (err) {
      console.error('Error cancelling order:', err);
      setError('Failed to cancel order');
    }
  };

  const trackingSteps = [
    { key: 'confirmed', label: 'Order Confirmed', description: 'Your order has been confirmed' },
    { key: 'processing', label: 'Processing', description: 'We are preparing your order' },
    { key: 'shipped', label: 'Shipped', description: 'Your order is on the way' },
    { key: 'delivered', label: 'Delivered', description: 'Order delivered successfully' }
  ];

  const getStepStatus = (stepKey, orderStatus) => {
    const statusOrder = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(orderStatus);
    const stepIndex = statusOrder.indexOf(stepKey);
    
    if (orderStatus === 'cancelled' || orderStatus === 'refunded') {
      return 'inactive';
    }
    
    if (stepIndex <= currentIndex) {
      return 'completed';
    } else if (stepIndex === currentIndex + 1) {
      return 'current';
    }
    return 'upcoming';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <XCircleIcon className="h-16 w-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Order Not Found</h3>
            <p className="text-gray-500 mb-6">{error || 'The order you are looking for does not exist.'}</p>
            <Link
              to="/orders"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Back to Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusConfig = orderStatuses[order.status] || orderStatuses.pending;
  const StatusIcon = statusConfig.icon;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/orders"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Orders
          </Link>
        </div>

        {/* Order Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order #{order.id}</h1>
              <p className="text-gray-600">Placed on {formatDate(order.created_at)}</p>
            </div>
            
            <div className="text-right">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                <StatusIcon className="h-4 w-4 mr-2" />
                {statusConfig.label}
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatPrice(order.total_amount)}
              </p>
            </div>
          </div>

          {/* Order Actions */}
          <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
            {canCancelOrder(order) && (
              <button
                onClick={handleCancelOrder}
                className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Cancel Order
              </button>
            )}
            <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center gap-2">
              <DownloadIcon className="h-4 w-4" />
              Download Invoice
            </button>
            <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors">
              Need Help?
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h2>
              
              <div className="space-y-4">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <img
                      src={item.product?.images?.[0]?.url || '/api/placeholder/80/80'}
                      alt={item.product?.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.product?.id}`}
                        className="text-lg font-medium text-gray-900 hover:text-blue-600 transition-colors block"
                      >
                        {item.product?.name}
                      </Link>
                      <p className="text-gray-600">{item.product?.description?.slice(0, 100)}...</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-gray-500">Qty: {item.quantity}</span>
                        <span className="text-lg font-semibold text-gray-900">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                    </div>
                    
                    {order.status === 'delivered' && (
                      <div className="text-center">
                        <button className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
                          <StarIcon className="h-4 w-4" />
                          Review
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Order Tracking */}
            {order.status !== 'cancelled' && order.status !== 'refunded' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Tracking</h2>
                
                <div className="space-y-4">
                  {trackingSteps.map((step, index) => {
                    const stepStatus = getStepStatus(step.key, order.status);
                    const isLast = index === trackingSteps.length - 1;
                    
                    return (
                      <div key={step.key} className="flex items-start">
                        <div className="flex flex-col items-center mr-4">
                          <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                            stepStatus === 'completed' 
                              ? 'bg-green-500 border-green-500 text-white'
                              : stepStatus === 'current'
                                ? 'bg-blue-500 border-blue-500 text-white'
                                : 'bg-white border-gray-300 text-gray-400'
                          }`}>
                            {stepStatus === 'completed' ? (
                              <CheckCircleIcon className="h-5 w-5" />
                            ) : (
                              <div className="w-3 h-3 rounded-full bg-current" />
                            )}
                          </div>
                          {!isLast && (
                            <div className={`w-0.5 h-8 mt-2 ${
                              stepStatus === 'completed' ? 'bg-green-500' : 'bg-gray-300'
                            }`} />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0 pb-8">
                          <p className={`text-sm font-medium ${
                            stepStatus === 'completed' || stepStatus === 'current'
                              ? 'text-gray-900'
                              : 'text-gray-500'
                          }`}>
                            {step.label}
                          </p>
                          <p className="text-sm text-gray-500">{step.description}</p>
                          {stepStatus === 'completed' && order.status_history?.[step.key] && (
                            <p className="text-xs text-gray-400 mt-1">
                              {formatDate(order.status_history[step.key])}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {order.tracking_number && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium text-blue-900">
                      Tracking Number: {order.tracking_number}
                    </p>
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2">
                      Track Package
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            {/* Delivery Address */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapPinIcon className="h-5 w-5" />
                Delivery Address
              </h3>
              
              {order.shipping_address ? (
                <div className="space-y-2">
                  <p className="font-medium text-gray-900">
                    {order.shipping_address.first_name} {order.shipping_address.last_name}
                  </p>
                  <p className="text-gray-700">{order.shipping_address.address_line_1}</p>
                  {order.shipping_address.address_line_2 && (
                    <p className="text-gray-700">{order.shipping_address.address_line_2}</p>
                  )}
                  <p className="text-gray-700">
                    {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}
                  </p>
                  <p className="text-gray-700">{order.shipping_address.country}</p>
                  <p className="text-gray-600 text-sm flex items-center gap-1">
                    <PhoneIcon className="h-4 w-4" />
                    {order.shipping_address.phone}
                  </p>
                </div>
              ) : (
                <p className="text-gray-500">No delivery address available</p>
              )}
            </div>

            {/* Payment Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CreditCardIcon className="h-5 w-5" />
                Payment Information
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Method</span>
                  <span className="font-medium text-gray-900 capitalize">
                    {order.payment_method || 'Online Payment'}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Status</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    order.payment_status === 'paid' 
                      ? 'bg-green-100 text-green-800'
                      : order.payment_status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                  }`}>
                    {order.payment_status || 'Pending'}
                  </span>
                </div>

                {order.razorpay_payment_id && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transaction ID</span>
                    <span className="font-mono text-sm text-gray-900">
                      {order.razorpay_payment_id}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-900">{formatPrice(order.subtotal_amount || 0)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="text-gray-900">{formatPrice(order.tax_amount || 0)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-gray-900">
                    {order.shipping_amount ? formatPrice(order.shipping_amount) : 'Free'}
                  </span>
                </div>
                
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-{formatPrice(order.discount_amount)}</span>
                  </div>
                )}
                
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <span className="text-lg font-semibold text-gray-900">
                      {formatPrice(order.total_amount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              
              <div className="space-y-3">
                <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">Reorder Items</span>
                    <ShoppingBagIcon className="h-5 w-5 text-gray-400" />
                  </div>
                </button>
                
                <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">Download Invoice</span>
                    <DownloadIcon className="h-5 w-5 text-gray-400" />
                  </div>
                </button>
                
                {order.status === 'delivered' && (
                  <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">Return Items</span>
                      <ArrowLeftIcon className="h-5 w-5 text-gray-400" />
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
