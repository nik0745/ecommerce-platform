const express = require('express');
const { body, validationResult } = require('express-validator');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product', 'name price images inventory sku')
      .populate('items.product.category', 'name');

    if (!cart) {
      // Create empty cart if none exists
      cart = new Cart({
        user: req.user.id,
        items: [],
        subtotal: 0,
        tax: { amount: 0, rate: 0 },
        shipping: { cost: 0 },
        discount: { amount: 0, percentage: 0 },
        total: 0
      });
      await cart.save();
    }

    res.json({ cart });

  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Server error while fetching cart' });
  }
});

// @route   POST /api/cart/add
// @desc    Add item to cart
// @access  Private
router.post('/add', [
  auth,
  body('productId').isMongoId().withMessage('Valid product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('variant').optional().isObject().withMessage('Variant must be an object')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { productId, quantity, variant } = req.body;

    // Check if product exists and is active
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({ message: 'Product not found or not available' });
    }

    // Check if product is in stock
    if (product.inventory.quantity < quantity) {
      return res.status(400).json({ 
        message: `Only ${product.inventory.quantity} items available in stock` 
      });
    }

    // Find or create cart
    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = new Cart({
        user: req.user.id,
        items: [],
        subtotal: 0,
        tax: { amount: 0, rate: 0 },
        shipping: { cost: 0 },
        discount: { amount: 0, percentage: 0 },
        total: 0
      });
    }

    // Add item to cart
    await cart.addItem(productId, quantity, variant, product.price);
    
    // Populate product details
    await cart.populate('items.product', 'name price images inventory sku');
    await cart.populate('items.product.category', 'name');

    res.json({
      message: 'Item added to cart successfully',
      cart
    });

  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Server error while adding item to cart' });
  }
});

// @route   PUT /api/cart/update/:productId
// @desc    Update item quantity in cart
// @access  Private
router.put('/update/:productId', [
  auth,
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('variant').optional().isObject().withMessage('Variant must be an object')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { productId } = req.params;
    const { quantity, variant } = req.body;

    // Check if product exists and is active
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({ message: 'Product not found or not available' });
    }

    // Check if product is in stock
    if (product.inventory.quantity < quantity) {
      return res.status(400).json({ 
        message: `Only ${product.inventory.quantity} items available in stock` 
      });
    }

    // Find cart
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // Update item quantity
    await cart.updateQuantity(productId, quantity, variant);
    
    // Populate product details
    await cart.populate('items.product', 'name price images inventory sku');
    await cart.populate('items.product.category', 'name');

    res.json({
      message: 'Cart updated successfully',
      cart
    });

  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ message: 'Server error while updating cart' });
  }
});

// @route   DELETE /api/cart/remove/:productId
// @desc    Remove item from cart
// @access  Private
router.delete('/remove/:productId', [
  auth,
  body('variant').optional().isObject().withMessage('Variant must be an object')
], async (req, res) => {
  try {
    const { productId } = req.params;
    const { variant } = req.body;

    // Find cart
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // Remove item from cart
    await cart.removeItem(productId, variant);
    
    // Populate product details
    await cart.populate('items.product', 'name price images inventory sku');
    await cart.populate('items.product.category', 'name');

    res.json({
      message: 'Item removed from cart successfully',
      cart
    });

  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Server error while removing item from cart' });
  }
});

// @route   DELETE /api/cart/clear
// @desc    Clear all items from cart
// @access  Private
router.delete('/clear', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // Clear cart
    await cart.clearCart();

    res.json({
      message: 'Cart cleared successfully',
      cart
    });

  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Server error while clearing cart' });
  }
});

// @route   POST /api/cart/apply-discount
// @desc    Apply discount code to cart
// @access  Private
router.post('/apply-discount', [
  auth,
  body('code').notEmpty().withMessage('Discount code is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { code } = req.body;

    // Find cart
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // TODO: Implement discount code validation logic
    // For now, we'll use a simple example
    let discountAmount = 0;
    let discountPercentage = 0;

    if (code === 'WELCOME10') {
      discountPercentage = 10;
      discountAmount = (cart.subtotal * 10) / 100;
    } else if (code === 'SAVE20') {
      discountPercentage = 20;
      discountAmount = (cart.subtotal * 20) / 100;
    } else {
      return res.status(400).json({ message: 'Invalid discount code' });
    }

    // Apply discount
    await cart.applyDiscount(code, discountAmount, discountPercentage);
    
    // Populate product details
    await cart.populate('items.product', 'name price images inventory sku');
    await cart.populate('items.product.category', 'name');

    res.json({
      message: 'Discount applied successfully',
      cart
    });

  } catch (error) {
    console.error('Apply discount error:', error);
    res.status(500).json({ message: 'Server error while applying discount' });
  }
});

// @route   DELETE /api/cart/remove-discount
// @desc    Remove discount from cart
// @access  Private
router.delete('/remove-discount', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // Remove discount
    await cart.removeDiscount();
    
    // Populate product details
    await cart.populate('items.product', 'name price images inventory sku');
    await cart.populate('items.product.category', 'name');

    res.json({
      message: 'Discount removed successfully',
      cart
    });

  } catch (error) {
    console.error('Remove discount error:', error);
    res.status(500).json({ message: 'Server error while removing discount' });
  }
});

// @route   POST /api/cart/shipping
// @desc    Set shipping method for cart
// @access  Private
router.post('/shipping', [
  auth,
  body('method').notEmpty().withMessage('Shipping method is required'),
  body('cost').isFloat({ min: 0 }).withMessage('Shipping cost must be a positive number')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { method, cost } = req.body;

    // Find cart
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // Set shipping
    await cart.setShipping(method, cost);
    
    // Populate product details
    await cart.populate('items.product', 'name price images inventory sku');
    await cart.populate('items.product.category', 'name');

    res.json({
      message: 'Shipping method updated successfully',
      cart
    });

  } catch (error) {
    console.error('Update shipping error:', error);
    res.status(500).json({ message: 'Server error while updating shipping method' });
  }
});

// @route   GET /api/cart/count
// @desc    Get cart item count
// @access  Private
router.get('/count', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.json({ count: 0 });
    }

    res.json({ count: cart.itemCount });

  } catch (error) {
    console.error('Get cart count error:', error);
    res.status(500).json({ message: 'Server error while getting cart count' });
  }
});

// @route   POST /api/cart/merge
// @desc    Merge guest cart with user cart after login
// @access  Private
router.post('/merge', [
  auth,
  body('sessionId').notEmpty().withMessage('Session ID is required')
], async (req, res) => {
  try {
    const { sessionId } = req.body;

    // Find guest cart
    const guestCart = await Cart.findOne({ sessionId, user: { $exists: false } });
    if (!guestCart) {
      return res.json({ message: 'No guest cart to merge' });
    }

    // Find or create user cart
    let userCart = await Cart.findOne({ user: req.user.id });
    if (!userCart) {
      userCart = new Cart({
        user: req.user.id,
        items: [],
        subtotal: 0,
        tax: { amount: 0, rate: 0 },
        shipping: { cost: 0 },
        discount: { amount: 0, percentage: 0 },
        total: 0
      });
    }

    // Merge items from guest cart
    for (const item of guestCart.items) {
      await userCart.addItem(item.product, item.quantity, item.variant, item.price);
    }

    // Remove guest cart
    await guestCart.remove();

    // Populate product details
    await userCart.populate('items.product', 'name price images inventory sku');
    await userCart.populate('items.product.category', 'name');

    res.json({
      message: 'Guest cart merged successfully',
      cart: userCart
    });

  } catch (error) {
    console.error('Merge cart error:', error);
    res.status(500).json({ message: 'Server error while merging cart' });
  }
});

module.exports = router;


