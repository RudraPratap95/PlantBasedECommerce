const express = require('express');
const router = express.Router();
const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  createSubCategory,
  getSubCategoriesByCategory,
  getAllSubCategories,
  deleteSubCategory
} = require('../controllers/categoryController');

router.get('/subcategory/all', getAllSubCategories);
router.get('/:categoryId/subcategories', getSubCategoriesByCategory);
router.post('/:categoryId/subcategories', createSubCategory);
router.delete('/subcategory/:id', deleteSubCategory);

router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;
