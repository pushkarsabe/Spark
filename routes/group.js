const express = require('express');
const authUser = require('../middleware/authUser');

const groupController = require('../controller/group'); // We'll assume you have this controller.

const router = express.Router();

// Create a new group (private chat or group chat)
router.post('/', authUser, groupController.createGroup);

// Get a specific group by ID
// router.get('/:id', authUser, groupController.getGroupById);

// Get all groups for the authenticated user
router.get('/getallData', authUser, groupController.getAllGroups);

module.exports = router;
