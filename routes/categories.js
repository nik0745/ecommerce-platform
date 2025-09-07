const express = require('express');
const { body, validationResult } = require('express-validator');
const Category = require('../models/Category');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .populate('children', 'name slug image isActive')
      .sort({ sortOrder: 1, name: 1 })
      .select('-__v');

    res.json({ categories });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error while fetching categories' });
  }
});

// @route   GET /api/categories/:id
// @desc    Get single category by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
      .populate('children', 'name slug image isActive')
      .populate('parent', 'name slug');

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (!category.isActive) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ category });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Category not found' });
    }
    console.error('Get category error:', error);
    res.status(500).json({ message: 'Server error while fetching category' });
  }
});

// @route   GET /api/categories/slug/:slug
// @desc    Get category by slug
// @access  Public
router.get('/slug/:slug', async (req, res) => {
  try {
    const category = await Category.findOne({ 
      slug: req.params.slug, 
      isActive: true 
    })
    .populate('children', 'name slug image isActive')
    .populate('parent', 'name slug');

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ category });

  } catch (error) {
    console.error('Get category by slug error:', error);
    res.status(500).json({ message: 'Server error while fetching category' });
  }
});

// @route   GET /api/categories/type/:type
// @desc    Get categories by type (jewellery, household, general)
// @access  Public
router.get('/type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    
    if (!['jewellery', 'household', 'general'].includes(type)) {
      return res.status(400).json({ message: 'Invalid category type' });
    }

    const categories = await Category.find({ 
      type, 
      isActive: true,
      parent: null // Only top-level categories
    })
    .populate('children', 'name slug image isActive')
    .sort({ sortOrder: 1, name: 1 })
    .select('-__v');

    res.json({ categories });

  } catch (error) {
    console.error('Get categories by type error:', error);
    res.status(500).json({ message: 'Server error while fetching categories' });
  }
});

// @route   GET /api/categories/:id/products
// @desc    Get products in a category
// @access  Public
router.get('/:id/products', async (req, res) => {
  try {
    const { page = 1, limit = 12, sort = 'createdAt', order = 'desc' } = req.query;
    
    const category = await Category.findById(req.params.id);
    if (!category || !category.isActive) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Get all descendant category IDs
    const descendantIds = await category.getDescendants();
    const categoryIds = [category._id, ...descendantIds];

    // Build filter
    const filter = {
      category: { $in: categoryIds },
      isActive: true
    };

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort object
    const sortObj = {};
    sortObj[sort] = order === 'asc' ? 1 : -1;

    // Get products
    const Product = require('../models/Product');
    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    // Get total count
    const total = await Product.countDocuments(filter);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      category: {
        id: category._id,
        name: category.name,
        slug: category.slug,
        description: category.description
      },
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
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Category not found' });
    }
    console.error('Get category products error:', error);
    res.status(500).json({ message: 'Server error while fetching category products' });
  }
});

// @route   POST /api/categories
// @desc    Create a new category
// @access  Private (Admin only)
router.post('/', [
  adminAuth,
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Category name must be between 2 and 50 characters'),
  body('slug').trim().isLength({ min: 2, max: 50 }).withMessage('Category slug must be between 2 and 50 characters'),
  body('type').isIn(['jewellery', 'household', 'general']).withMessage('Valid category type is required'),
  body('parent').optional().isMongoId().withMessage('Parent must be a valid category ID')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      slug,
      description,
      parent,
      type,
      image,
      icon,
      color,
      isFeatured,
      sortOrder,
      seo,
      jewellery,
      household
    } = req.body;

    // Check if slug already exists
    const existingCategory = await Category.findOne({ slug });
    if (existingCategory) {
      return res.status(400).json({ message: 'Category with this slug already exists' });
    }

    // Check if parent exists (if provided)
    if (parent) {
      const parentCategory = await Category.findById(parent);
      if (!parentCategory) {
        return res.status(400).json({ message: 'Parent category not found' });
      }
    }

    // Create new category
    const category = new Category({
      name,
      slug,
      description,
      parent,
      type,
      image,
      icon,
      color,
      isFeatured,
      sortOrder,
      seo,
      jewellery,
      household
    });

    await category.save();

    res.status(201).json({
      message: 'Category created successfully',
      category
    });

  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Server error while creating category' });
  }
});

// @route   PUT /api/categories/:id
// @desc    Update a category
// @access  Private (Admin only)
router.put('/:id', [
  adminAuth,
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Category name must be between 2 and 50 characters'),
  body('slug').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Category slug must be between 2 and 50 characters')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if slug is being changed and if it already exists
    if (req.body.slug && req.body.slug !== category.slug) {
      const existingCategory = await Category.findOne({ slug: req.body.slug });
      if (existingCategory) {
        return res.status(400).json({ message: 'Category with this slug already exists' });
      }
    }

    // Check if parent is being changed to itself or a descendant
    if (req.body.parent) {
      if (req.body.parent === category._id.toString()) {
        return res.status(400).json({ message: 'Category cannot be its own parent' });
      }
      
      const descendants = await category.getDescendants();
      if (descendants.includes(req.body.parent)) {
        return res.status(400).json({ message: 'Cannot set parent to a descendant category' });
      }
    }

    // Update category
    Object.assign(category, req.body);
    await category.save();

    res.json({
      message: 'Category updated successfully',
      category
    });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Category not found' });
    }
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error while updating category' });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete a category (soft delete)
// @access  Private (Admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if category has children
    const hasChildren = await category.hasChildren();
    if (hasChildren) {
      return res.status(400).json({ 
        message: 'Cannot delete category with subcategories. Please delete subcategories first.' 
      });
    }

    // Check if category has products
    const Product = require('../models/Product');
    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category with products. Please remove or reassign products first.' 
      });
    }

    // Soft delete - mark as inactive
    category.isActive = false;
    await category.save();

    res.json({ message: 'Category deleted successfully' });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Category not found' });
    }
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error while deleting category' });
  }
});

// @route   GET /api/categories/admin/tree
// @desc    Get category tree for admin (Admin only)
// @access  Private (Admin only)
router.get('/admin/tree', adminAuth, async (req, res) => {
  try {
    const categories = await Category.find()
      .populate('children', 'name slug isActive')
      .populate('parent', 'name slug')
      .sort({ sortOrder: 1, name: 1 })
      .select('-__v');

    res.json({ categories });

  } catch (error) {
    console.error('Get category tree error:', error);
    res.status(500).json({ message: 'Server error while fetching category tree' });
  }
});

// @route   PUT /api/categories/:id/reorder
// @desc    Reorder categories (Admin only)
// @access  Private (Admin only)
router.put('/:id/reorder', [
  adminAuth,
  body('sortOrder').isInt({ min: 0 }).withMessage('Sort order must be a non-negative integer')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { sortOrder } = req.body;

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Update sort order
    category.sortOrder = sortOrder;
    await category.save();

    res.json({
      message: 'Category order updated successfully',
      category: {
        id: category._id,
        name: category.name,
        sortOrder: category.sortOrder
      }
    });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Category not found' });
    }
    console.error('Reorder category error:', error);
    res.status(500).json({ message: 'Server error while reordering category' });
  }
});

module.exports = router;

