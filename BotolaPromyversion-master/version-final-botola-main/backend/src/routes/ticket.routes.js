const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticket.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.post('/book', verifyToken, ticketController.bookTicket);
router.get('/my-tickets', verifyToken, ticketController.getUserTickets);

module.exports = router;
