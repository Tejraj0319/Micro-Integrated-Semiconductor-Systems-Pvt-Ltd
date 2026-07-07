class ApiResponse {
  static success(message, data = {}) {
    return {
      success: true,
      message,
      data,
    };
  }

  static error(message, errors = []) {
    return {
      success: false,
      message,
      errors,
    };
  }
}

module.exports = ApiResponse;
