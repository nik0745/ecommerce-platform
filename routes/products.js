const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { auth, optionalAuth, adminAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products with filtering, sorting, and pagination
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('sort').optional().isIn(['name', 'price', 'createdAt', 'ratings.average']).withMessage('Invalid sort field'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('Order must be asc or desc'),
  query('category').optional().isMongoId().withMessage('Invalid category ID'),
  query('search').optional().isString().withMessage('Search must be a string'),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('Min price must be a positive number'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Max price must be a positive number'),
  query('inStock').optional().isBoolean().withMessage('In stock must be a boolean'),
  query('onSale').optional().isBoolean().withMessage('On sale must be a boolean'),
  query('featured').optional().isBoolean().withMessage('Featured must be a boolean')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      page = 1,
      limit = 12,
      sort = 'createdAt',
      order = 'desc',
      category,
      search,
      minPrice,
      maxPrice,
      inStock,
      onSale,
      featured,
      material,
      brand
    } = req.query;

    // Build filter object
    const filter = { isActive: true };

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    if (inStock !== undefined) {
      if (inStock === 'true') {
        filter['inventory.quantity'] = { $gt: 0 };
      } else {
        filter['inventory.quantity'] = { $lte: 0 };
      }
    }

    if (onSale !== undefined) {
      filter.isOnSale = onSale === 'true';
    }

    if (featured !== undefined) {
      filter.isFeatured = featured === 'true';
    }

    if (material) {
      filter['jewellery.material'] = material;
    }

    if (brand) {
      filter.brand = { $regex: brand, $options: 'i' };
    }

    // Build sort object
    const sortObj = {};
    sortObj[sort] = order === 'asc' ? 1 : -1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    // Get total count for pagination
    const total = await Product.countDocuments(filter);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalProducts: total,
        hasNextPage,
        hasPrevPage,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error while fetching products' });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('createdBy', 'firstName lastName');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (!product.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Product not found' });
    }
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Server error while fetching product' });
  }
});

// @route   GET /api/products/slug/:slug
// @desc    Get product by slug
// @access  Public
router.get('/slug/:slug', async (req, res) => {
  try {
    const product = await Product.findOne({ 'seo.slug': req.params.slug, isActive: true })
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('createdBy', 'firstName lastName');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });

  } catch (error) {
    console.error('Get product by slug error:', error);
    res.status(500).json({ message: 'Server error while fetching product' });
  }
});

// @route   POST /api/products
// @desc    Create a new product
// @access  Private (Admin only)
router.post('/', [
  adminAuth,
  body('name').trim().isLength({ min: 3, max: 100 }).withMessage('Product name must be between 3 and 100 characters'),
  body('description').trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
  body('category').isMongoId().withMessage('Valid category ID is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('sku').notEmpty().withMessage('SKU is required'),
  body('seo.slug').notEmpty().withMessage('SEO slug is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      description,
      shortDescription,
      category,
      subcategory,
      brand,
      sku,
      price,
      comparePrice,
      costPrice,
      currency,
      images,
      variants,
      attributes,
      specifications,
      jewellery,
      household,
      inventory,
      shipping,
      seo,
      tags,
      isFeatured,
      isOnSale,
      saleStartDate,
      saleEndDate
    } = req.body;

    // Check if SKU already exists
    const existingProduct = await Product.findOne({ sku });
    if (existingProduct) {
      return res.status(400).json({ message: 'Product with this SKU already exists' });
    }

    // Check if slug already exists
    if (seo?.slug) {
      const existingSlug = await Product.findOne({ 'seo.slug': seo.slug });
      if (existingSlug) {
        return res.status(400).json({ message: 'Product with this slug already exists' });
      }
    }

    // Create new product
    const product = new Product({
      name,
      description,
      shortDescription,
      category,
      subcategory,
      brand,
      sku,
      price,
      comparePrice,
      costPrice,
      currency,
      images,
      variants,
      attributes,
      specifications,
      jewellery,
      household,
      inventory,
      shipping,
      seo,
      tags,
      isFeatured,
      isOnSale,
      saleStartDate,
      saleEndDate,
      createdBy: req.user.id
    });

    await product.save();

    res.status(201).json({
      message: 'Product created successfully',
      product
    });

  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error while creating product' });
  }
});

// @route   PUT /api/products/:id
// @desc    Update a product
// @access  Private (Admin only)
router.put('/:id', [
  adminAuth,
  body('name').optional().trim().isLength({ min: 3, max: 100 }).withMessage('Product name must be between 3 and 100 characters'),
  body('description').optional().trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if SKU is being changed and if it already exists
    if (req.body.sku && req.body.sku !== product.sku) {
      const existingProduct = await Product.findOne({ sku: req.body.sku });
      if (existingProduct) {
        return res.status(400).json({ message: 'Product with this SKU already exists' });
      }
    }

    // Check if slug is being changed and if it already exists
    if (req.body.seo?.slug && req.body.seo.slug !== product.seo?.slug) {
      const existingSlug = await Product.findOne({ 'seo.slug': req.body.seo.slug });
      if (existingSlug) {
        return res.status(400).json({ message: 'Product with this slug already exists' });
      }
    }

    // Update product
    Object.assign(product, req.body);
    await product.save();

    res.json({
      message: 'Product updated successfully',
      product
    });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Product not found' });
    }
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error while updating product' });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete a product (soft delete)
// @access  Private (Admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Soft delete - mark as inactive
    product.isActive = false;
    await product.save();

    res.json({ message: 'Product deleted successfully' });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Product not found' });
    }
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error while deleting product' });
  }
});

// @route   POST /api/products/:id/images
// @desc    Upload product images
// @access  Private (Admin only)
router.post('/:id/images', [adminAuth, upload.array('images', 10)], async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded' });
    }

    // Process uploaded images
    const newImages = req.files.map((file, index) => ({
      url: file.path,
      alt: req.body.alt?.[index] || file.originalname,
      isPrimary: index === 0 // First image is primary
    }));

    // Add new images to product
    product.images.push(...newImages);
    await product.save();

    res.json({
      message: 'Images uploaded successfully',
      images: newImages
    });

  } catch (error) {
    console.error('Upload images error:', error);
    res.status(500).json({ message: 'Server error while uploading images' });
  }
});

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const products = await Product.find({ 
      isFeatured: true, 
      isActive: true 
    })
    .populate('category', 'name slug')
    .limit(8)
    .select('-__v');

    res.json({ products });

  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({ message: 'Server error while fetching featured products' });
  }
});

// @route   GET /api/products/on-sale
// @desc    Get products on sale
// @access  Public
router.get('/on-sale', async (req, res) => {
  try {
    const products = await Product.find({ 
      isOnSale: true, 
      isActive: true 
    })
    .populate('category', 'name slug')
    .limit(12)
    .select('-__v');

    res.json({ products });

  } catch (error) {
    console.error('Get on-sale products error:', error);
    res.status(500).json({ message: 'Server error while fetching on-sale products' });
  }
});

// @route   GET /api/products/search/suggestions
// @desc    Get search suggestions
// @access  Public
router.get('/search/suggestions', [
  query('q').notEmpty().withMessage('Search query is required')
], async (req, res) => {
  try {
    const { q } = req.query;
    
    const suggestions = await Product.find({
      $text: { $search: q },
      isActive: true
    })
    .select('name brand category')
    .populate('category', 'name')
    .limit(5);

    res.json({ suggestions });

  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({ message: 'Server error while fetching search suggestions' });
  }
});

module.exports = router;

