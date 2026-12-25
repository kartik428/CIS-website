const checkPermission = (requiredPermission) => {

    return (req, res, next) => {
        try {

            // Check authenticated admin
            if (!req.admin) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required"
                });
            }

            // Super Admin has full access
            if (req.admin.isSuperAdmin === true) {
                return next();
            }

            // Check assigned role
            if (!req.admin.role) {
                return res.status(403).json({
                    success: false,
                    message: "No role assigned"
                });
            }

            // Check active role
            if (!req.admin.role.isActive) {
                return res.status(403).json({
                    success: false,
                    message: "Your role is inactive"
                });
            }

            // Get permissions
            const permissions = req.admin.role.permissions || [];

            // Check required permission
            if (!permissions.includes(requiredPermission)) {
                return res.status(403).json({
                    success: false,
                    message: "You don't have permission to perform this action"
                });
            }

            // Permission granted
            next();

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Permission verification failed"
            });
        }
    };
};

export default checkPermission;
