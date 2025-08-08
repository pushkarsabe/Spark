const express = require('express');
const authUser = require('../middleware/authUser'); // Middleware to check authentication
const chatController = require('../controller/chat');

const router = express.Router();

router.post('/send', authUser, chatController.sendMessage);

router.get('/:groupId', authUser, chatController.getChatMessages);

module.exports = router;
