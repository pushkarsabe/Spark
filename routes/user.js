const express = require('express');
const multer = require('multer');
const authUser = require('../middleware/authUser');
const upload = multer({ dest: 'uploads/' });

const router = express.Router();

const userController = require('../controller/user');

router.post('/signup', userController.postAddSignup);

router.post('/login', userController.postLogin);

router.get('/userData', authUser, userController.getUserData);

router.get('/userAlldata', authUser, userController.getAllUserData);

router.get('/:userId', authUser, userController.getSingleUserData);

router.put('/user-update', upload.single('profileImage'), authUser, userController.updateUser);

router.delete('/delete', authUser, userController.deleteUser);

module.exports = router;