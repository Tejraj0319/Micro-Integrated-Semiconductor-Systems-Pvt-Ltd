const express = require('express');
const validateUserMiddleware = require('../validators/user.validator');
const { validateUser } = require('../controllers/user.controller');

const router = express.Router();

router.post('/users/validate', validateUserMiddleware, validateUser);

module.exports = router;
