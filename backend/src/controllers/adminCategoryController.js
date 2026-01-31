const categoryService = require('../services/categoryService');

async function listCategories(req, res, next) {
  try {
    const categories = await categoryService.getAllCategoriesAdmin();
    res.json({ data: categories });
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const { name, sortOrder } = req.body;
    const category = await categoryService.createCategory({ name, sortOrder });
    res.status(201).json({ data: category });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const { name, sortOrder } = req.body;
    const category = await categoryService.updateCategory(req.params.id, { name, sortOrder });
    res.json({ data: category });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

async function toggleCategoryActive(req, res, next) {
  try {
    const category = await categoryService.toggleCategoryActive(req.params.id);
    res.json({ data: category });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

async function reorderCategories(req, res, next) {
  try {
    await categoryService.reorderCategories(req.body.orderedIds);
    res.json({ message: 'Categories reordered' });
  } catch (err) {
    next(err);
  }
}

async function createSubcategory(req, res, next) {
  try {
    const { name } = req.body;
    const subcategory = await categoryService.createSubcategory(req.params.categoryId, { name });
    res.status(201).json({ data: subcategory });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

async function updateSubcategory(req, res, next) {
  try {
    const { name } = req.body;
    const subcategory = await categoryService.updateSubcategory(req.params.id, { name });
    res.json({ data: subcategory });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

async function toggleSubcategoryActive(req, res, next) {
  try {
    const subcategory = await categoryService.toggleSubcategoryActive(req.params.id);
    res.json({ data: subcategory });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  toggleCategoryActive,
  reorderCategories,
  createSubcategory,
  updateSubcategory,
  toggleSubcategoryActive,
};
