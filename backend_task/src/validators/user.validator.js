const Joi = require('joi');
const ApiError = require('../utils/ApiError');

const userSchema = Joi.object({
  full_name: Joi.string().trim().required(),
  email: Joi.string().trim().email().required(),
  mobile: Joi.string().trim().pattern(/^[0-9]{10}$/).required(),
  status: Joi.string().valid('Active', 'Inactive').optional(),
});

const validateUser = (req, _res, next) => {
  const { error } = userSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return next(new ApiError(400, 'Validation failed', errors));
  }

  return next();
};

module.exports = validateUser;
