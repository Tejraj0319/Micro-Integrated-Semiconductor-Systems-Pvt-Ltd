const pool = require('../config/db');

const findByEmail = async (email, connection = null) => {
  const executor = connection || pool;
  const [rows] = await executor.execute(
    'SELECT user_id, full_name, email, mobile, status FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  return rows[0] || null;
};

const findByMobile = async (mobile, connection = null) => {
  const executor = connection || pool;
  const [rows] = await executor.execute(
    'SELECT user_id, full_name, email, mobile, status FROM users WHERE mobile = ? LIMIT 1',
    [mobile]
  );

  return rows[0] || null;
};

const createUser = async (userData, connection = null) => {
  const executor = connection || pool;
  const { full_name, email, mobile, status } = userData;
  const [result] = await executor.execute(
    'INSERT INTO users (full_name, email, mobile, status) VALUES (?, ?, ?, ?)',
    [full_name, email, mobile, status || 'Active']
  );

  return {
    user_id: result.insertId,
    full_name,
    email,
    mobile,
    status: status || 'Active',
  };
};

const findById = async (userId, connection = null) => {
  const executor = connection || pool;
  const [rows] = await executor.execute(
    'SELECT user_id, full_name, email, mobile, status FROM users WHERE user_id = ? LIMIT 1',
    [userId]
  );

  return rows[0] || null;
};

module.exports = {
  findByEmail,
  findByMobile,
  createUser,
  findById,
};
