import express from 'express'
import authMiddleware from '../middleware/auth.js'
import { allowRoles } from '../middlewares/roleMiddleware.js'
import auditController from '../controllers/auditController.js'

const router = express.Router()
router.use(authMiddleware)
router.get('/', allowRoles('Admin', 'Manager'), auditController.list)
export default router
