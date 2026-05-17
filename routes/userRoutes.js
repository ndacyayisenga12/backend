const express = require('express');

const router = express.Router();

const userController = require('../controllers/userController');

const authMiddleware = require('../middleware/authMiddleware');

const roleMiddleware = require('../middleware/roleMiddleware');

router.post('/register', userController.register);

router.post('/login', userController.login);

router.get(
    '/users',
    authMiddleware,
    roleMiddleware('admin'),
    userController.getUsers
);

router.get(
    '/users/:id',
    authMiddleware,
    userController.getUser
);

router.put(
    '/users/:id',
    authMiddleware,
    userController.updateUser
);

router.delete(
    '/users/:id',
    authMiddleware,
    userController.deleteUser
);

module.exports = router;