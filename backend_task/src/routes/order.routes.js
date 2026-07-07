const express = require('express');
const orderValidator = require('../validators/order.validator');
const { createOrder, getOrder } = require('../controllers/order.controller');

const router = express.Router();

router.post('/orders', orderValidator, createOrder);
router.get('/orders/:id', getOrder);

module.exports = router;
