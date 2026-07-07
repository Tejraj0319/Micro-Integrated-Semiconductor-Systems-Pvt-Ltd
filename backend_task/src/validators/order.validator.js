const Joi = require('joi');
const ApiError = require('../utils/ApiError');

const itemSchema = Joi.object({
  product_name: Joi.string().trim().required(),
  quantity: Joi.number().integer().greater(0).required(),
  price: Joi.number().greater(0).required(),
});

const orderSchema = Joi.object({
  user: Joi.object({
    full_name: Joi.string().trim().required(),
    email: Joi.string().trim().email().required(),
    mobile: Joi.string().trim().pattern(/^[0-9]{10}$/).required(),
  }).required(),

  order: Joi.object({
    order_date: Joi.date().required(),
    items: Joi.array().items(itemSchema).min(1).required(),
  }).required(),
});

const productNames = (items) => {
  const seen = new Set();
  const duplicates = [];

  items.forEach((item) => {
    const productName = item.product_name?.trim().toLowerCase();
    if (productName && seen.has(productName)) {
      duplicates.push(item.product_name);
    } else if (productName) {
      seen.add(productName);
    }
  });

  return duplicates;
};

const orderValidator = (req, _res, next) => {
  const { error } = orderSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return next(new ApiError(400, 'Validation failed', errors));
  }

  const items = req.body?.order?.items || [];
  const duplicateNames = productNames(items);

  if (duplicateNames.length > 0) {
    return next(
      new ApiError(400, 'Duplicate product names are not allowed in the same order', duplicateNames.map((name) => `Duplicate product name: ${name}`))
    );
  }

  return next();
};

module.exports = orderValidator;
