const STAFF_ROLES = ['Admin', 'Manager', 'Receptionist', 'Kitchen', 'Housekeeping']

export function allowRoles(...allowedRoles) {
  return (req, res, next) => {
    const role = req.user?.role
    if (!role) return res.status(401).json({ success: false, message: 'Bạn cần đăng nhập.' })

    const normalizedAllowed = allowedRoles.map((item) => String(item).toLowerCase())
    const currentRole = String(role).toLowerCase()
    const employeeAllowed = normalizedAllowed.includes('employee') && STAFF_ROLES.map((item) => item.toLowerCase()).includes(currentRole)

    if (!normalizedAllowed.includes(currentRole) && !employeeAllowed) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thực hiện chức năng này.' })
    }
    next()
  }
}
