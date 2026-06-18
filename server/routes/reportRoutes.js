import express from 'express'
import authMiddleware from '../middleware/auth.js'
import { allowRoles } from '../middlewares/roleMiddleware.js'
import reportController from '../controllers/reportController.js'

const router = express.Router()
router.use(authMiddleware)
router.get('/summary', allowRoles('Admin', 'Manager', 'Employee', 'Customer'), reportController.summary)
router.get('/revenue', allowRoles('Admin', 'Manager', 'Employee'), reportController.revenue)
router.get('/occupancy', allowRoles('Admin', 'Manager', 'Employee'), reportController.occupancy)
export default router
