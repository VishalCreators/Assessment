const User = require('../models/User');

//Get All Users
// GET /api/users
// Access: Admin only
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');

        res.json({
            count: users.length,
            data:  users
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Single User
// GET /api/users/:id
// Access: Admin only
exports.getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ data: user });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update User 
// PUT /api/users/:id
// Access: Admin only
exports.updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Prevent Admin from changing their own role/status
        if (req.user.id === req.params.id) {
            return res.status(400).json({ message: 'You cannot change your own role or status' });
        }

        // only role and status can be updated here
        const { role, status } = req.body;
        const updateData = {};
        if (role)   updateData.role   = role;
        if (status) updateData.status = status;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ message: 'Provide role or status to update' });
        }

        const updated = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        res.json({
            message: 'User updated successfully',
            data:    updated
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(400).json({ message: error.message });
    }
};

// Delete User
// DELETE /api/users/:id
// Access: Admin only
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Prevent self-delete
        if (req.user.id === req.params.id) {
            return res.status(400).json({ message: 'You cannot delete your own account' });
        }

        await user.deleteOne();

        res.json({ message: 'User deleted successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};