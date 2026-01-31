const { Category, Subcategory } = require('../models');
const { slugify } = require('../utils/helpers');

async function getAllCategories() {
  return Category.findAll({
    where: { isActive: true },
    order: [['sortOrder', 'ASC']],
    attributes: ['id', 'name', 'slug', 'sortOrder'],
  });
}

async function getCategoriesWithSubcategories() {
  return Category.findAll({
    where: { isActive: true },
    include: [
      {
        model: Subcategory,
        as: 'subcategories',
        where: { isActive: true },
        attributes: ['id', 'name', 'slug'],
        required: false,
      },
    ],
    order: [
      ['sortOrder', 'ASC'],
      [{ model: Subcategory, as: 'subcategories' }, 'name', 'ASC'],
    ],
    attributes: ['id', 'name', 'slug', 'sortOrder'],
  });
}

async function getSubcategoriesByCategoryId(categoryId) {
  return Subcategory.findAll({
    where: { categoryId, isActive: true },
    attributes: ['id', 'name', 'slug'],
    order: [['name', 'ASC']],
  });
}

// ---- Admin functions ----

async function getAllCategoriesAdmin() {
  return Category.findAll({
    include: [
      {
        model: Subcategory,
        as: 'subcategories',
        attributes: ['id', 'name', 'slug', 'isActive'],
      },
    ],
    order: [
      ['sortOrder', 'ASC'],
      [{ model: Subcategory, as: 'subcategories' }, 'name', 'ASC'],
    ],
    attributes: ['id', 'name', 'slug', 'sortOrder', 'isActive'],
  });
}

async function createCategory({ name, sortOrder = 0 }) {
  const slug = slugify(name);
  const existing = await Category.findOne({ where: { slug } });
  if (existing) {
    const err = new Error('A category with this name already exists');
    err.status = 409;
    throw err;
  }
  return Category.create({ name, slug, sortOrder });
}

async function updateCategory(id, { name, sortOrder }) {
  const category = await Category.findByPk(id);
  if (!category) {
    const err = new Error('Category not found');
    err.status = 404;
    throw err;
  }

  const slug = slugify(name);
  const existing = await Category.findOne({ where: { slug } });
  if (existing && existing.id !== category.id) {
    const err = new Error('A category with this name already exists');
    err.status = 409;
    throw err;
  }

  category.name = name;
  category.slug = slug;
  if (sortOrder !== undefined) category.sortOrder = sortOrder;
  await category.save();
  return category;
}

async function toggleCategoryActive(id) {
  const category = await Category.findByPk(id);
  if (!category) {
    const err = new Error('Category not found');
    err.status = 404;
    throw err;
  }
  category.isActive = !category.isActive;
  await category.save();
  return category;
}

async function reorderCategories(orderedIds) {
  const updates = orderedIds.map((id, index) =>
    Category.update({ sortOrder: index }, { where: { id } })
  );
  await Promise.all(updates);
}

async function createSubcategory(categoryId, { name }) {
  const category = await Category.findByPk(categoryId);
  if (!category) {
    const err = new Error('Category not found');
    err.status = 404;
    throw err;
  }

  const slug = slugify(name);
  const existing = await Subcategory.findOne({ where: { categoryId, slug } });
  if (existing) {
    const err = new Error('A subcategory with this name already exists in this category');
    err.status = 409;
    throw err;
  }

  return Subcategory.create({ categoryId, name, slug });
}

async function updateSubcategory(id, { name }) {
  const subcategory = await Subcategory.findByPk(id);
  if (!subcategory) {
    const err = new Error('Subcategory not found');
    err.status = 404;
    throw err;
  }

  const slug = slugify(name);
  const existing = await Subcategory.findOne({
    where: { categoryId: subcategory.categoryId, slug },
  });
  if (existing && existing.id !== subcategory.id) {
    const err = new Error('A subcategory with this name already exists in this category');
    err.status = 409;
    throw err;
  }

  subcategory.name = name;
  subcategory.slug = slug;
  await subcategory.save();
  return subcategory;
}

async function toggleSubcategoryActive(id) {
  const subcategory = await Subcategory.findByPk(id);
  if (!subcategory) {
    const err = new Error('Subcategory not found');
    err.status = 404;
    throw err;
  }
  subcategory.isActive = !subcategory.isActive;
  await subcategory.save();
  return subcategory;
}

module.exports = {
  getAllCategories,
  getCategoriesWithSubcategories,
  getSubcategoriesByCategoryId,
  getAllCategoriesAdmin,
  createCategory,
  updateCategory,
  toggleCategoryActive,
  reorderCategories,
  createSubcategory,
  updateSubcategory,
  toggleSubcategoryActive,
};
