const express = require('express');
const router = express.Router();
const matchController = require('../controllers/match.controller');
const { verifyToken, isAdmin } = require('../middlewares/auth.middleware');

router.get('/', matchController.getAll);
router.get('/:id', matchController.getOne);
router.post('/', [verifyToken, isAdmin], matchController.create);
router.delete('/:id', [verifyToken, isAdmin], matchController.delete);

module.exports = router;
