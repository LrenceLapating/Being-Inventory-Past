// Middleware to check user role permissions
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Authentication required'
            });
        }
        
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Forbidden',
                message: 'Insufficient permissions for this action'
            });
        }
        
        next();
    };
};

// Role hierarchy helper
const roleHierarchy = {
    'Admin': 3,
    'Staff': 2,
    'Viewer': 1
};

// Check if user has minimum role level
const hasMinimumRole = (userRole, minimumRole) => {
    return roleHierarchy[userRole] >= roleHierarchy[minimumRole];
};

module.exports = { authorize, hasMinimumRole };
