const express = require('express');
const { getPaymentStatus } = require('../controllers/payment.controller');

const router = express.Router();

router.get('/:id', getPaymentStatus);

module.exports = router;
