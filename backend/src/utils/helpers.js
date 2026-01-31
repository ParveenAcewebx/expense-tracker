const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

function generateToken() {
  return uuidv4();
}

function generateTokenExpiry(hours = 24) {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function paginate(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function formatPaginationResponse(rows, count, page, limit) {
  return {
    data: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
}

module.exports = {
  generateToken,
  generateTokenExpiry,
  slugify,
  paginate,
  formatPaginationResponse,
};
