import express from 'express'
import authMiddleware from '../middleware/auth.js'
import { allowRoles } from '../middlewares/roleMiddleware.js'
import serviceController from '../controllers/serviceController.js'

const router = express.Router()

router.get('/', serviceController.getServices)
router.post('/', authMiddleware, allowRoles('Admin', 'Manager'), serviceController.createService)
router.put('/:id', authMiddleware, allowRoles('Admin', 'Manager'), serviceController.updateService)
router.delete('/:id', authMiddleware, allowRoles('Admin', 'Manager'), serviceController.deleteService)
router.get('/orders', authMiddleware, allowRoles('Admin', 'Manager', 'Employee', 'Customer'), serviceController.getOrders)
router.post('/orders', authMiddleware, allowRoles('Admin', 'Manager', 'Employee', 'Customer'), serviceController.createOrder)
router.patch('/orders/:id/status', authMiddleware, allowRoles('Admin', 'Manager', 'Employee'), serviceController.updateOrderStatus)

export default router
