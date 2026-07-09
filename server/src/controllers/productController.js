const Product = require('../models/Product');
const Category = require('../models/Category'); // Added Category import
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// Helper to check if string is valid ObjectId
const mongoose = require('mongoose');
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Get all products with filters, search, and sorting
// @route   GET /api/products
// @access  Public
const getAllProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category, // Still support 'category' filter but look in the 'categories' array
    subCategory,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    lat,
    lng,
    maxDistance = 10000, // Default 10km
    benefit,
    sunlight,
    watering,
    sort = '-createdAt',
    page = 1,
    limit = 12
  } = req.query;

  // Build query
  const query = {};

  // Geospatial sorting/filtering
  let isGeoSearch = false;
  if (lat && lng) {
    const longitude = parseFloat(lng);
    const latitude = parseFloat(lat);

    isGeoSearch = true;
    query.location = {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [longitude, latitude]
        }
        // No $maxDistance — so all products show, just ordered by proximity
      }
    };
  }

  // Text search
  if (search) {
    query.$text = { $search: search };
  }

  // Category filter
  if (category) {
    if (isValidObjectId(category)) {
      query.categories = category;
    } else {
      // Find category by name if it's not an ID
      const categoryDoc = await Category.findOne({ name: new RegExp('^' + category + '$', 'i') });
      if (categoryDoc) {
        query.categories = categoryDoc._id;
      } else {
        // If category name doesn't exist, search will return empty (safe)
        query.categories = new mongoose.Types.ObjectId();
      }
    }
  }

  // SubCategory filter
  if (subCategory) {
    if (isValidObjectId(subCategory)) {
      query.subCategories = subCategory;
    }
  }

  // Price range filter
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  // Rating filter
  if (minRating) {
    query.averageRating = { $gte: Number(minRating) };
  }

  // Stock filter
  if (inStock === 'true') {
    query.stock = { $gt: 0 };
  }

  // Benefit filter
  if (benefit) {
    query.benefits = benefit;
  }

  // care filters
  if (sunlight) {
    query.sunlight = sunlight;
  }
  if (watering) {
    query.watering = watering;
  }

  // Build sort object
  let sortOption = {};
  switch (sort) {
    case 'newest':
      sortOption = { createdAt: -1 };
      break;
    case 'oldest':
      sortOption = { createdAt: 1 };
      break;
    case 'price-asc':
      sortOption = { price: 1 };
      break;
    case 'price-desc':
      sortOption = { price: -1 };
      break;
    case 'rating':
      sortOption = { averageRating: -1 };
      break;
    case 'name':
      sortOption = { name: 1 };
      break;
    case 'popular':
      sortOption = { totalReviews: -1 };
      break;
    default:
      sortOption = { createdAt: -1 };
  }

  // If text search is used, add text score for relevance sorting
  if (search) {
    sortOption = { score: { $meta: 'textScore' }, ...sortOption };
  }

  // Pagination
  const skip = (Number(page) - 1) * Number(limit);

  // Execute query
  let products;
  let total;

  if (isGeoSearch) {
    // MongoDB $near automatically sorts by distance. 
    // If user provided a specific sort like price, we use that instead.
    const finalSort = sort === 'newest' ? {} : sortOption;

    products = await Product.find(query)
      .populate('categories', 'name')
      .populate('subCategories', 'name')
      .sort(finalSort)
      .limit(Number(limit))
      .skip(skip);

    // countDocuments doesn't support $near, so we remove it for the count
    const countQuery = { ...query };
    delete countQuery.location;
    total = await Product.countDocuments(countQuery);
  } else {
    products = await Product.find(query)
      .populate('categories', 'name')
      .populate('subCategories', 'name')
      .sort(sortOption)
      .limit(Number(limit))
      .skip(skip);

    total = await Product.countDocuments(query);
  }

  return res.status(200).json(
    new ApiResponse(200, {
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      },
      filters: {
        search,
        category,
        subCategory,
        minPrice,
        maxPrice,
        minRating,
        inStock,
        sort
      }
    }, "Products fetched successfully")
  );
});

// @desc    Get seller's products
// @route   GET /api/products/seller/me
// @access  Private/Seller
const getSellerProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id }).populate('categories', 'name').populate('subCategories', 'name');
  return res.status(200).json(
    new ApiResponse(200, products, "Seller products fetched successfully")
  );
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('categories', 'name')
    .populate('subCategories', 'name')
    .populate('seller', 'businessDetails.businessName fullName');
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return res.status(200).json(
    new ApiResponse(200, product, "Product fetched successfully")
  );
});

// @desc    Get products by category
// @route   GET /api/products/category/:categoryId
// @access  Public
const getProductsByCategory = asyncHandler(async (req, res) => {
  const categoryId = req.params.categoryId;
  const products = await Product.find({
    $or: [
      { categories: categoryId },
      { category: categoryId }
    ]
  }).populate('categories', 'name').populate('subCategories', 'name');
  return res.status(200).json(
    new ApiResponse(200, products, "Products fetched successfully")
  );
});

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
const searchProducts = asyncHandler(async (req, res) => {
  const keyword = req.query.keyword ? {
    name: {
      $regex: req.query.keyword,
      $options: 'i'
    }
  } : {};

  const products = await Product.find({ ...keyword }).populate('categories', 'name').populate('subCategories', 'name');
  return res.status(200).json(
    new ApiResponse(200, products, "Products searched successfully")
  );
});

// @desc    Create product
// @route   POST /api/products
// @access  Admin
const createProduct = asyncHandler(async (req, res) => {
  const { sellerLat, sellerLng, ...rest } = req.body;
  const productData = { ...rest };

  // If user is a seller, assign them as the seller
  if (req.user && req.user.role === 'seller') {
    productData.seller = req.user._id;

    // Denormalize seller's location to product for efficient GeoSearch
    if (req.user.businessDetails && req.user.businessDetails.location) {
      productData.location = req.user.businessDetails.location;
    }
  }

  // If admin explicitly provides coordinates, use them (overrides all other options)
  if (sellerLat != null && sellerLng != null) {
    const lat = parseFloat(sellerLat);
    const lng = parseFloat(sellerLng);
    if (!isNaN(lat) && !isNaN(lng) && !(lat === 0 && lng === 0)) {
      productData.location = { type: 'Point', coordinates: [lng, lat] };
    }
  }

  // Ensure location has default if still missing (e.g. admin created without coordinates)
  if (!productData.location) {
    productData.location = { type: 'Point', coordinates: [0, 0] };
  }

  const product = await Product.create(productData);
  return res.status(201).json(
    new ApiResponse(201, product, "Product created successfully")
  );
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Admin
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // Check ownership if user is a seller
  if (req.user.role === 'seller' && product.seller && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to update this product');
  }

  const { sellerLat, sellerLng, ...updateFields } = req.body;

  // Allow admin to fix product coordinates via explicit lat/lng
  if (sellerLat != null && sellerLng != null) {
    const lat = parseFloat(sellerLat);
    const lng = parseFloat(sellerLng);
    if (!isNaN(lat) && !isNaN(lng) && !(lat === 0 && lng === 0)) {
      updateFields.location = { type: 'Point', coordinates: [lng, lat] };
    }
  } else if (req.user.role === 'seller' && req.user.businessDetails?.location) {
    // If seller updates their product, sync their current business location
    updateFields.location = req.user.businessDetails.location;
  }

  const updatedProduct = await Product.findByIdAndUpdate(req.params.id, updateFields, {
    new: true,
    runValidators: true
  });

  return res.status(200).json(
    new ApiResponse(200, updatedProduct, "Product updated successfully")
  );
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // Check ownership if user is a seller
  if (req.user.role === 'seller' && product.seller && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to delete this product');
  }

  await product.deleteOne();
  return res.status(200).json(
    new ApiResponse(200, {}, "Product deleted successfully")
  );
});

// @desc    Update stock
// @route   PUT /api/products/:id/stock
// @access  Admin/System
const updateStock = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  product.stock = quantity;
  await product.save();

  return res.status(200).json(
    new ApiResponse(200, product, "Stock updated successfully")
  );
});

module.exports = {
  getAllProducts,
  getSellerProducts,
  getProductById,
  getProductsByCategory,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock
};
