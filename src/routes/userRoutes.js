const express = require('express');
const router = express.Router();

const {
    getUsers,
    updateUser,
    deleteUser,
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/auth');

// Only Admin can access all user routes
router.use(protect);
router.use(authorize('Admin'));

router.get('/', getUsers);

router.put('/:id', updateUser);

router.delete('/:id', deleteUser);

module.exports = router;