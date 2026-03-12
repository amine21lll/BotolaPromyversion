const express = require('express');
const router = express.Router();
const stadiumController = require('../controllers/stadium.controller');

router.get('/', stadiumController.getAll);

module.exports = router;
