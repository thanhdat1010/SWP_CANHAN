import express from 'express'
import authMiddleware from '../middleware/auth.js'
import reservationController from '../controllers/reservationController.js'

const router = express.Router()

router.get('/', authMiddleware, reservationController.getReservations)
router.post('/', authMiddleware, reservationController.createReservation)
router.patch('/:id/status', authMiddleware, reservationController.updateStatus)
router.post('/:id/cancel', authMiddleware, reservationController.cancel)
router.post('/:id/check-in', authMiddleware, reservationController.checkIn)
router.post('/:id/check-out', authMiddleware, reservationController.checkOut)

export default router
