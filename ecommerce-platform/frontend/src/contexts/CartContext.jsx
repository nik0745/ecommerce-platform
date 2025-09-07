import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

const CartContext = createContext();

// Cart reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_CART':
      return { 
        ...state, 
        items: action.payload.items || [], 
        subtotal: action.payload.subtotal || 0,
        totalItems: action.payload.total_items || 0,
        loading: false 
      };
    case 'ADD_ITEM':
      return { ...state, loading: false };
    case 'UPDATE_ITEM':
      return { ...state, loading: false };
    case 'REMOVE_ITEM':
      return { ...state, loading: false };
    case 'CLEAR_CART':
      return { 
        ...state, 
        items: [], 
        subtotal: 0, 
        totalItems: 0,
        loading: false 
      };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    default:
      return state;
  }
};

// Initial state
const initialState = {
  items: [],
  subtotal: 0,
  totalItems: 0,
  loading: false,
  error: null,
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { isAuthenticated, user } = useAuth();

  // Fetch cart when user logs in
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchCart();
    } else {
      // Clear cart when user logs out
      dispatch({ type: 'CLEAR_CART' });
    }
  }, [isAuthenticated, user]);

  // Fetch cart from API
  const fetchCart = async () => {
    if (!isAuthenticated) return;
    
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const cart = await cartAPI.getCart();
      dispatch({ type: 'SET_CART', payload: cart });
    } catch (error) {
      console.error('Error fetching cart:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch cart' });
    }
  };

  // Add item to cart
  const addToCart = async (item) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      await cartAPI.addToCart(item);
      await fetchCart(); // Refresh cart
      toast.success('Item added to cart!');
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to add item to cart';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    }
  };

  // Update cart item quantity
  const updateCartItem = async (itemId, quantity) => {
    if (!isAuthenticated) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      await cartAPI.updateCartItem(itemId, quantity);
      await fetchCart(); // Refresh cart
      toast.success('Cart updated!');
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to update cart';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    }
  };

  // Remove item from cart
  const removeFromCart = async (itemId) => {
    if (!isAuthenticated) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      await cartAPI.removeFromCart(itemId);
      await fetchCart(); // Refresh cart
      toast.success('Item removed from cart!');
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to remove item';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
      throw error;
    }
  };

  // Clear entire cart
  const clearCart = async () => {
    if (!isAuthenticated) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      await cartAPI.clearCart();
      dispatch({ type: 'CLEAR_CART' });
      toast.success('Cart cleared!');
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to clear cart';
      dispatch({ type: 'SET_ERROR', payload: message });
      toast.error(message);
    }
  };

  // Get cart count
  const getCartCount = async () => {
    if (!isAuthenticated) return 0;
    
    try {
      const data = await cartAPI.getCartCount();
      return data.count;
    } catch (error) {
      console.error('Error getting cart count:', error);
      return 0;
    }
  };

  // Check if product is in cart
  const isInCart = (productId, variantId = null) => {
    return state.items.some(item => 
      item.product_id === productId && 
      (variantId ? item.variant_id === variantId : !item.variant_id)
    );
  };

  // Get item quantity in cart
  const getItemQuantity = (productId, variantId = null) => {
    const item = state.items.find(item => 
      item.product_id === productId && 
      (variantId ? item.variant_id === variantId : !item.variant_id)
    );
    return item ? item.quantity : 0;
  };

  const value = {
    ...state,
    fetchCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartCount,
    isInCart,
    getItemQuantity,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
