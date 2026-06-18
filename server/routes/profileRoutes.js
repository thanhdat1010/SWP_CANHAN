import express from 'express'
import authMiddleware from '../middleware/auth.js'
import profileController from '../controllers/profileController.js'

const router = express.Router()

router.get('/', authMiddleware, profileController.getProfile)
router.put('/', authMiddleware, profileController.updateProfile)

export default router
