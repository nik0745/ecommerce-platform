import axios from 'axios';
import { toast } from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || error.message || 'An error occurred';
    
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
    } else if (error.response?.status === 403) {
      toast.error('Access denied.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else {
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  
  refreshToken: async (refreshToken) => {
    const response = await api.post('/auth/refresh', { refresh_token: refreshToken });
    return response.data;
  },
  
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
  
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },
  
  resetPassword: async (token, password) => {
    const response = await api.post('/auth/reset-password', { token, password });
    return response.data;
  },
  
  verifyEmail: async (token) => {
    const response = await api.post('/auth/verify-email', { token });
    return response.data;
  },
};

// Products API
export const productsAPI = {
  getProducts: async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data;
  },
  
  getProduct: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },
  
  getFeaturedProducts: async (limit = 10) => {
    const response = await api.get('/products/featured', { params: { limit } });
    return response.data;
  },
  
  getTrendingProducts: async (limit = 10) => {
    const response = await api.get('/products/trending', { params: { limit } });
    return response.data;
  },
  
  getNewArrivals: async (limit = 10) => {
    const response = await api.get('/products/new-arrivals', { params: { limit } });
    return response.data;
  },
  
  getProductVariants: async (productId) => {
    const response = await api.get(`/products/${productId}/variants`);
    return response.data;
  },
  
  getRelatedProducts: async (productId, limit = 6) => {
    const response = await api.get(`/products/${productId}/related`, { params: { limit } });
    return response.data;
  },
  
  searchProducts: async (query, filters = {}) => {
    const params = { search: query, ...filters };
    const response = await api.get('/products', { params });
    return response.data;
  },
};

// Categories API
export const categoriesAPI = {
  getCategories: async (includeProducts = false) => {
    const response = await api.get('/categories', { 
      params: { include_products: includeProducts } 
    });
    return response.data;
  },
  
  getCategoriesTree: async () => {
    const response = await api.get('/categories/tree');
    return response.data;
  },
  
  getCategory: async (id) => {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },
  
  getCategoryProducts: async (categoryId, params = {}) => {
    const response = await api.get(`/categories/${categoryId}/products`, { params });
    return response.data;
  },
};

// Cart API
export const cartAPI = {
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data;
  },
  
  addToCart: async (item) => {
    const response = await api.post('/cart/items', item);
    return response.data;
  },
  
  updateCartItem: async (itemId, quantity) => {
    const response = await api.put(`/cart/items/${itemId}`, { quantity });
    return response.data;
  },
  
  removeFromCart: async (itemId) => {
    const response = await api.delete(`/cart/items/${itemId}`);
    return response.data;
  },
  
  clearCart: async () => {
    const response = await api.delete('/cart/clear');
    return response.data;
  },
  
  getCartCount: async () => {
    const response = await api.get('/cart/count');
    return response.data;
  },
};

// Orders API
export const ordersAPI = {
  getOrders: async (params = {}) => {
    const response = await api.get('/orders', { params });
    return response.data;
  },
  
  getOrder: async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },
  
  createOrder: async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },
  
  cancelOrder: async (id) => {
    const response = await api.put(`/orders/${id}/cancel`);
    return response.data;
  },
  
  trackOrder: async (id) => {
    const response = await api.get(`/orders/${id}/track`);
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },
  
  updateProfile: async (userData) => {
    const response = await api.put('/users/profile', userData);
    return response.data;
  },
  
  changePassword: async (passwordData) => {
    const response = await api.put('/users/password', passwordData);
    return response.data;
  },
  
  getAddresses: async () => {
    const response = await api.get('/users/addresses');
    return response.data;
  },
  
  createAddress: async (addressData) => {
    const response = await api.post('/users/addresses', addressData);
    return response.data;
  },
  
  updateAddress: async (id, addressData) => {
    const response = await api.put(`/users/addresses/${id}`, addressData);
    return response.data;
  },
  
  deleteAddress: async (id) => {
    const response = await api.delete(`/users/addresses/${id}`);
    return response.data;
  },
};

// Reviews API
export const reviewsAPI = {
  getProductReviews: async (productId, params = {}) => {
    const response = await api.get(`/reviews/product/${productId}`, { params });
    return response.data;
  },
  
  getReviewSummary: async (productId) => {
    const response = await api.get(`/reviews/product/${productId}/summary`);
    return response.data;
  },
  
  createReview: async (reviewData) => {
    const response = await api.post('/reviews', reviewData);
    return response.data;
  },
  
  updateReview: async (id, reviewData) => {
    const response = await api.put(`/reviews/${id}`, reviewData);
    return response.data;
  },
  
  deleteReview: async (id) => {
    const response = await api.delete(`/reviews/${id}`);
    return response.data;
  },
  
  markReviewHelpful: async (id) => {
    const response = await api.post(`/reviews/${id}/helpful`);
    return response.data;
  },
  
  getWishlist: async () => {
    const response = await api.get('/reviews/wishlist');
    return response.data;
  },
  
  addToWishlist: async (productId) => {
    const response = await api.post(`/reviews/wishlist/${productId}`);
    return response.data;
  },
  
  removeFromWishlist: async (productId) => {
    const response = await api.delete(`/reviews/wishlist/${productId}`);
    return response.data;
  },
};

// Payments API
export const paymentsAPI = {
  createRazorpayOrder: async (orderId) => {
    const response = await api.post('/payments/create-order', null, {
      params: { order_id: orderId }
    });
    return response.data;
  },
  
  verifyPayment: async (paymentData) => {
    const response = await api.post('/payments/verify', paymentData);
    return response.data;
  },
  
  getPaymentStatus: async (orderId) => {
    const response = await api.get(`/payments/orders/${orderId}/payment-status`);
    return response.data;
  },
  
  createRefund: async (paymentId, amount = null) => {
    const response = await api.post('/payments/refund', { payment_id: paymentId, amount });
    return response.data;
  },
};

export default api;
