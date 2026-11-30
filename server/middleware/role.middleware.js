// src/middleware/role.middleware.js
// Restricts a route to specific roles. Must be used AFTER `authenticate`,
// since it reads req.user which authenticate sets.
//
// Usage on a route:
//   router.delete('/listings/:id', authenticate, authorize('admin', 'sub_admin'), controllerFn)

function normalizeRole(role) {
  if (role === 'super_admin') return 'admin';
  if (role === 'agent') return 'seller';
  return role;
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    const userRole = req.user?.role;
    const normalized = normalizeRole(userRole);
    if (!userRole || (!allowedRoles.includes(userRole) && !allowedRoles.includes(normalized))) {
      return res.status(403).json({ error: 'You do not have permission to perform this action' });
    }
    next();
  };
}

module.exports = authorize;
