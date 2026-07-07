const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const orderRepository = require('../repositories/order.repository');
const userService = require('./user.service');

const calculateTotalAmount = (items) =>
  Number(
    items.reduce((total, item) => total + Number(item.quantity) * Number(item.price), 0).toFixed(2)
  );

const buildOrderResponse = (rows) => {
  const firstRow = rows[0];

  if (!firstRow) {
    return null;
  }

  return {
    user: {
      user_id: firstRow.user_id,
      full_name: firstRow.full_name,
      email: firstRow.email,
      mobile: firstRow.mobile,
      status: firstRow.status,
    },
    order: {
      order_id: firstRow.order_id,
      order_date: firstRow.order_date,
      total_amount: Number(firstRow.total_amount),
    },
    items: rows
      .filter((row) => row.item_id)
      .map((row) => ({
        item_id: row.item_id,
        product_name: row.product_name,
        quantity: row.quantity,
        price: Number(row.price),
      })),
  };
};

const createOrder = async (payload) => {
  const { user, order } = payload;
  const totalAmount = calculateTotalAmount(order.items);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const resolvedUser = await userService.findOrCreateUser({
      full_name: user.full_name,
      email: user.email,
      mobile: user.mobile,
    }, connection);

    const createdOrder = await orderRepository.createOrder(
      {
        userId: resolvedUser.user_id,
        orderDate: order.order_date,
        totalAmount,
      },
      connection
    );

    for (const item of order.items) {
      await orderRepository.createOrderItem(
        {
          orderId: createdOrder.insertId,
          productName: item.product_name,
          quantity: item.quantity,
          price: item.price,
        },
        connection
      );
    }

    await connection.commit();

    return {
      order_id: createdOrder.insertId,
      user_id: resolvedUser.user_id,
      total_amount: totalAmount,
      total_items: order.items.length,
    };
  } catch (error) {
    await connection.rollback();

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(500, 'Failed to create order');
  } finally {
    connection.release();
  }
};

const getOrderById = async (orderId) => {
  const rows = await orderRepository.getOrderDetails(orderId);

  if (!rows.length) {
    throw new ApiError(404, 'Order not found');
  }

  const result = buildOrderResponse(rows);

  if (!result) {
    throw new ApiError(404, 'Order not found');
  }

  return result;
};

module.exports = {
  createOrder,
  getOrderById,
};
