const ApiError = require('../utils/ApiError');
const userRepository = require('../repositories/user.repository');

const findOrCreateUser = async (userData, connection = null) => {
  const { full_name, email, mobile } = userData;

  const existingEmailUser = await userRepository.findByEmail(email, connection);
  const existingMobileUser = await userRepository.findByMobile(mobile, connection);

  if (existingEmailUser && existingMobileUser && existingEmailUser.user_id !== existingMobileUser.user_id) {
    throw new ApiError(400, 'Email and mobile belong to different existing users');
  }

  if (existingEmailUser) {
    return existingEmailUser;
  }

  if (existingMobileUser) {
    return existingMobileUser;
  }

  return userRepository.createUser(
    {
      full_name,
      email,
      mobile,
      status: 'Active',
    },
    connection
  );
};

const validateExistingUser = async (userData) => {
  const { email, mobile, status } = userData;

  if (status && status !== 'Active') {
    throw new ApiError(400, 'User status must be Active');
  }

  const existingEmailUser = await userRepository.findByEmail(email);
  if (existingEmailUser) {
    throw new ApiError(400, 'Email already exists');
  }

  const existingMobileUser = await userRepository.findByMobile(mobile);
  if (existingMobileUser) {
    throw new ApiError(400, 'Mobile already exists');
  }

  return {
    message: 'User validation successful',
  };
};

module.exports = {
  findOrCreateUser,
  validateExistingUser,
};
