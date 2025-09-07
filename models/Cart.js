const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: String,
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative']
    },
    variant: {
      name: String,
      value: String
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  subtotal: {
    type: Number,
    default: 0,
    min: [0, 'Subtotal cannot be negative']
  },
  tax: {
    amount: {
      type: Number,
      default: 0,
      min: [0, 'Tax amount cannot be negative']
    },
    rate: {
      type: Number,
      default: 0,
      min: [0, 'Tax rate cannot be negative']
    }
  },
  shipping: {
    cost: {
      type: Number,
      default: 0,
      min: [0, 'Shipping cost cannot be negative']
    },
    method: String,
    estimatedDelivery: Date
  },
  discount: {
    code: String,
    amount: {
      type: Number,
      default: 0,
      min: [0, 'Discount amount cannot be negative']
    },
    percentage: {
      type: Number,
      default: 0,
      min: [0, 'Discount percentage cannot be negative']
    }
  },
  total: {
    type: Number,
    default: 0,
    min: [0, 'Total cannot be negative']
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'INR']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: {
    type: Date,
    default: function() {
      return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
cartSchema.index({ user: 1 });
cartSchema.index({ sessionId: 1 });
cartSchema.index({ expiresAt: 1 });

// Virtual for item count
cartSchema.virtual('itemCount').get(function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

// Virtual for unique product count
cartSchema.virtual('uniqueProductCount').get(function() {
  return this.items.length;
});

// Virtual for is cart empty
cartSchema.virtual('isEmpty').get(function() {
  return this.items.length === 0;
});

// Method to add item to cart
cartSchema.methods.addItem = function(productId, quantity = 1, variant = null, price = null) {
  const existingItem = this.items.find(item => 
    item.product.toString() === productId.toString() && 
    JSON.stringify(item.variant) === JSON.stringify(variant)
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({
      product: productId,
      quantity,
      variant,
      price: price || 0
    });
  }

  this.calculateTotals();
  return this.save();
};

// Method to remove item from cart
cartSchema.methods.removeItem = function(productId, variant = null) {
  this.items = this.items.filter(item => 
    !(item.product.toString() === productId.toString() && 
      JSON.stringify(item.variant) === JSON.stringify(variant))
  );
  
  this.calculateTotals();
  return this.save();
};

// Method to update item quantity
cartSchema.methods.updateQuantity = function(productId, quantity, variant = null) {
  const item = this.items.find(item => 
    item.product.toString() === productId.toString() && 
    JSON.stringify(item.variant) === JSON.stringify(variant)
  );

  if (item) {
    if (quantity <= 0) {
      this.removeItem(productId, variant);
    } else {
      item.quantity = quantity;
      this.calculateTotals();
    }
  }

  return this.save();
};

// Method to clear cart
cartSchema.methods.clearCart = function() {
  this.items = [];
  this.calculateTotals();
  return this.save();
};

// Method to calculate totals
cartSchema.methods.calculateTotals = function() {
  this.subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Calculate tax
  this.tax.amount = (this.subtotal * this.tax.rate) / 100;
  
  // Calculate total
  this.total = this.subtotal + this.tax.amount + this.shipping.cost - this.discount.amount;
  
  return this;
};

// Method to apply discount
cartSchema.methods.applyDiscount = function(code, amount, percentage = 0) {
  this.discount.code = code;
  this.discount.amount = amount;
  this.discount.percentage = percentage;
  this.calculateTotals();
  return this.save();
};

// Method to remove discount
cartSchema.methods.removeDiscount = function() {
  this.discount = {
    code: null,
    amount: 0,
    percentage: 0
  };
  this.calculateTotals();
  return this.save();
};

// Method to set shipping method
cartSchema.methods.setShipping = function(method, cost) {
  this.shipping.method = method;
  this.shipping.cost = cost;
  this.calculateTotals();
  return this.save();
};

// Method to check if cart is expired
cartSchema.methods.isExpired = function() {
  return new Date() > this.expiresAt;
};

// Method to refresh expiration
cartSchema.methods.refreshExpiration = function() {
  this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  return this.save();
};

// Static method to find or create cart
cartSchema.statics.findOrCreateCart = async function(userId, sessionId = null) {
  let cart = await this.findOne({ 
    $or: [
      { user: userId },
      { sessionId: sessionId }
    ]
  });

  if (!cart) {
    cart = new this({
      user: userId,
      sessionId,
      items: [],
      subtotal: 0,
      tax: { amount: 0, rate: 0 },
      shipping: { cost: 0 },
      discount: { amount: 0, percentage: 0 },
      total: 0
    });
  }

  return cart;
};

// Pre-save middleware to calculate totals
cartSchema.pre('save', function(next) {
  if (this.isModified('items') || this.isModified('tax') || this.isModified('shipping') || this.isModified('discount')) {
    this.calculateTotals();
  }
  next();
});

// Ensure virtual fields are serialized
cartSchema.set('toJSON', { virtuals: true });
cartSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Cart', cartSchema);

