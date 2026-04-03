const User = require('../models/User');

//  Get all users (Admin only)
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');

        res.json({
            count: users.length,
            data: users
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


//  Update user (role / status)
exports.updateUser = async (req, res) => {
    try {
        const { role, status } = req.body;

        // Only allow specific fields
        const updateData = {};
        if (role) updateData.role = role;
        if (status) updateData.status = status;

        let user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (req.user.id === req.params.id) {
            return res.status(400).json({ message: 'Cannot update your own role/status' });
        }

        user = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        res.json(user);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};


//  Delete user
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Prevent self-delete
        if (req.user.id === req.params.id) {
            return res.status(400).json({ message: 'Cannot delete your own account' });
        }

        await user.deleteOne();

        res.json({ message: 'User deleted successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};