const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authorized. No token provided.' });
        }

        const token = authHeader.split(' ')[1];

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({ message: 'User no longer exists' });
        }

        if (user.status === 'inactive') {
            return res.status(403).json({ message: 'Account is inactive. Contact admin.' });
        }

        req.user = user;
        next();

    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};

// Authorize: role-based access control
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Access denied. This action requires one of: ${roles.join(', ')}`
            });
        }
        next();
    };
};