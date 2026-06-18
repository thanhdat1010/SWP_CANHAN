import express from 'express'
import authMiddleware from '../middleware/auth.js'
import { allowRoles } from '../middlewares/roleMiddleware.js'
import employeeController from '../controllers/employeeController.js'

const router = express.Router()
router.use(authMiddleware)
router.get('/', allowRoles('Admin', 'Manager'), employeeController.list)
router.post('/', allowRoles('Admin', 'Manager'), employeeController.create)
router.put('/:id', allowRoles('Admin', 'Manager'), employeeController.update)
router.delete('/:id', allowRoles('Admin', 'Manager'), employeeController.remove)
export default router
