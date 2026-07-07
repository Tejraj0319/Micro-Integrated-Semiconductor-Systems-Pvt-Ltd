const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const userService = require('../services/user.service');

const validateUser = asyncHandler(async (req, res) => {
  await userService.validateExistingUser(req.body);

  res.status(200).json(ApiResponse.success('User validation successful'));
});

module.exports = {
  validateUser,
};
