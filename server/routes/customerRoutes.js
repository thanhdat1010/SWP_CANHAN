import express from 'express'
import authMiddleware from '../middleware/auth.js'
import { allowRoles } from '../middlewares/roleMiddleware.js'
import customerController from '../controllers/customerController.js'

const router = express.Router()
router.use(authMiddleware)
router.get('/', allowRoles('Admin', 'Manager', 'Employee'), customerController.list)
router.post('/', allowRoles('Admin', 'Manager', 'Employee'), customerController.create)
router.put('/:id', allowRoles('Admin', 'Manager', 'Employee'), customerController.update)
router.delete('/:id', allowRoles('Admin', 'Manager'), customerController.remove)
router.get('/:id/history', allowRoles('Admin', 'Manager', 'Employee'), customerController.history)
export default router
