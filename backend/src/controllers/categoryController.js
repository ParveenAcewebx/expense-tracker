const categoryService = require('../services/categoryService');

async function getAllCategories(req, res, next) {
  try {
    const categories = await categoryService.getAllCategories();
    res.json({ data: categories });
  } catch (error) {
    next(error);
  }
}

async function getCategoriesWithSubcategories(req, res, next) {
  try {
    const categories = await categoryService.getCategoriesWithSubcategories();
    res.json({ data: categories });
  } catch (error) {
    next(error);
  }
}

async function getSubcategories(req, res, next) {
  try {
    const { id } = req.params;
    const subcategories = await categoryService.getSubcategoriesByCategoryId(id);
    res.json({ data: subcategories });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllCategories,
  getCategoriesWithSubcategories,
  getSubcategories,
};
