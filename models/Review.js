const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    validate: {
      validator: Number.isInteger,
      message: 'Rating must be a whole number'
    }
  },
  title: {
    type: String,
    trim: true,
    maxlength: 100
  },
  comment: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  helpful: {
    count: {
      type: Number,
      default: 0
    },
    users: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    caption: {
      type: String,
      maxlength: 100
    }
  }],
  verified: {
    type: Boolean,
    default: false
  },
  verifiedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound index to ensure one review per user per product
reviewSchema.index({ user: 1, product: 1 }, { unique: true });

// Index for efficient querying
reviewSchema.index({ product: 1, isActive: 1, createdAt: -1 });
reviewSchema.index({ user: 1, createdAt: -1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ isFeatured: 1 });

// Virtual for average rating (if needed)
reviewSchema.virtual('ratingText').get(function() {
  const ratings = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very Good',
    5: 'Excellent'
  };
  return ratings[this.rating] || 'Unknown';
});

// Method to mark review as helpful
reviewSchema.methods.markHelpful = function(userId) {
  if (!this.helpful.users.includes(userId)) {
    this.helpful.users.push(userId);
    this.helpful.count = this.helpful.users.length;
    return true;
  }
  return false;
};

// Method to unmark review as helpful
reviewSchema.methods.unmarkHelpful = function(userId) {
  const index = this.helpful.users.indexOf(userId);
  if (index > -1) {
    this.helpful.users.splice(index, 1);
    this.helpful.count = this.helpful.users.length;
    return true;
  }
  return false;
};

// Static method to get average rating for a product
reviewSchema.statics.getAverageRating = function(productId) {
  return this.aggregate([
    { $match: { product: productId, isActive: true } },
    { $group: { _id: null, avgRating: { $avg: '$rating' } } }
  ]);
};

// Static method to get rating distribution for a product
reviewSchema.statics.getRatingDistribution = function(productId) {
  return this.aggregate([
    { $match: { product: productId, isActive: true } },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
    { $sort: { _id: -1 } }
  ]);
};

// Pre-save middleware to update product rating
reviewSchema.pre('save', async function(next) {
  if (this.isModified('rating') || this.isNew) {
    try {
      const Product = mongoose.model('Product');
      const stats = await this.constructor.aggregate([
        { $match: { product: this.product, isActive: true } },
        { $group: { _id: null, avgRating: { $avg: '$rating' }, totalReviews: { $sum: 1 } } }
      ]);
      
      if (stats.length > 0) {
        await Product.findByIdAndUpdate(this.product, {
          averageRating: Math.round(stats[0].avgRating * 10) / 10,
          totalReviews: stats[0].totalReviews
        });
      }
    } catch (error) {
      console.error('Error updating product rating:', error);
    }
  }
  next();
});

// Pre-remove middleware to update product rating
reviewSchema.pre('remove', async function(next) {
  try {
    const Product = mongoose.model('Product');
    const stats = await this.constructor.aggregate([
      { $match: { product: this.product, isActive: true, _id: { $ne: this._id } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, totalReviews: { $sum: 1 } } }
    ]);
    
    if (stats.length > 0) {
      await Product.findByIdAndUpdate(this.product, {
        averageRating: Math.round(stats[0].avgRating * 10) / 10,
        totalReviews: stats[0].totalReviews
      });
    } else {
      await Product.findByIdAndUpdate(this.product, {
        averageRating: 0,
        totalReviews: 0
      });
    }
  } catch (error) {
    console.error('Error updating product rating after review removal:', error);
  }
  next();
});

// Ensure virtual fields are serialized
reviewSchema.set('toJSON', { virtuals: true });
reviewSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Review', reviewSchema);

