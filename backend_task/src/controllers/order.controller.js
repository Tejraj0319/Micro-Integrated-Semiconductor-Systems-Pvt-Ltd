const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const orderService = require('../services/order.service');

const createOrder = asyncHandler(async (req, res) => {
  const orderData = await orderService.createOrder(req.body);

  res.status(201).json(ApiResponse.success('Order created successfully', orderData));
});

const getOrder = asyncHandler(async (req, res) => {
  const orderData = await orderService.getOrderById(req.params.id);

  res.status(200).json(ApiResponse.success('Order fetched successfully', orderData));
});

module.exports = {
  createOrder,
  getOrder,
};
