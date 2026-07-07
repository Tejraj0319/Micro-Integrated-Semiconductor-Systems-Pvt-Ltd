const pool = require('../config/db');

const createOrder = async ({ userId, orderDate, totalAmount }, connection = null) => {
  const executor = connection || pool;
  const [result] = await executor.execute(
    'INSERT INTO orders (user_id, order_date, total_amount) VALUES (?, ?, ?)',
    [userId, orderDate, totalAmount]
  );

  return {
    insertId: result.insertId,
  };
};

const createOrderItem = async ({ orderId, productName, quantity, price }, connection = null) => {
  const executor = connection || pool;
  const [result] = await executor.execute(
    'INSERT INTO order_items (order_id, product_name, quantity, price) VALUES (?, ?, ?, ?)',
    [orderId, productName, quantity, price]
  );

  return {
    insertId: result.insertId,
  };
};

const getOrderDetails = async (orderId, connection = null) => {
  const executor = connection || pool;
  const [rows] = await executor.execute(
    `SELECT
      u.user_id,
      u.full_name,
      u.email,
      u.mobile,
      u.status,
      o.order_id,
      o.order_date,
      o.total_amount,
      oi.item_id,
      oi.product_name,
      oi.quantity,
      oi.price
    FROM orders AS o
    INNER JOIN users AS u ON o.user_id = u.user_id
    LEFT JOIN order_items AS oi ON o.order_id = oi.order_id
    WHERE o.order_id = ?
    ORDER BY oi.item_id ASC`,
    [orderId]
  );

  return rows;
};

module.exports = {
  createOrder,
  createOrderItem,
  getOrderDetails,
};
