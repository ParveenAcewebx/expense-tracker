const reportService = require('../services/reportService');

async function getSummary(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getSummary({ startDate, endDate, userId: req.user.id });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getByCategory(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getByCategory({ startDate, endDate, userId: req.user.id });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getByPaymentMode(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getByPaymentMode({ startDate, endDate, userId: req.user.id });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getMonthlyTrend(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getMonthlyTrend({ startDate, endDate, userId: req.user.id });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

// Admin versions — no userId filter
async function getAdminSummary(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getSummary({ startDate, endDate });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getAdminByCategory(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getByCategory({ startDate, endDate });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getAdminByPaymentMode(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getByPaymentMode({ startDate, endDate });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getAdminMonthlyTrend(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getMonthlyTrend({ startDate, endDate });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getCategoryDetail(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getCategoryDetail({ startDate, endDate, userId: req.user.id });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getItemwise(req, res, next) {
  try {
    const { startDate, endDate, categoryId, paymentMode, page, limit } = req.query;
    const result = await reportService.getItemwise({ startDate, endDate, userId: req.user.id, categoryId, paymentMode, page, limit });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getDailyTrend(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getDailyTrend({ startDate, endDate, userId: req.user.id });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getAdminCategoryDetail(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getCategoryDetail({ startDate, endDate });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

async function getAdminItemwise(req, res, next) {
  try {
    const { startDate, endDate, categoryId, paymentMode, page, limit } = req.query;
    const result = await reportService.getItemwise({ startDate, endDate, categoryId, paymentMode, page, limit });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getAdminDailyTrend(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const result = await reportService.getDailyTrend({ startDate, endDate });
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSummary,
  getByCategory,
  getByPaymentMode,
  getMonthlyTrend,
  getCategoryDetail,
  getItemwise,
  getDailyTrend,
  getAdminSummary,
  getAdminByCategory,
  getAdminByPaymentMode,
  getAdminMonthlyTrend,
  getAdminCategoryDetail,
  getAdminItemwise,
  getAdminDailyTrend,
};
