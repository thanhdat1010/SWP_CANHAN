import express from 'express'
import roomController from '../controllers/roomController.js'
import authMiddleware from '../middleware/auth.js'
import { allowRoles } from '../middlewares/roleMiddleware.js'

const router = express.Router()

router.get('/types', roomController.getRoomTypes)
router.get('/search', roomController.searchRooms)
router.get('/', roomController.getRooms)
router.post('/', authMiddleware, allowRoles('Admin', 'Manager'), roomController.createRoom)
router.put('/:id', authMiddleware, allowRoles('Admin', 'Manager'), roomController.updateRoom)
router.patch('/:id/status', authMiddleware, allowRoles('Admin', 'Manager', 'Employee'), roomController.updateRoomStatus)
router.delete('/:id', authMiddleware, allowRoles('Admin', 'Manager'), roomController.deleteRoom)

export default router
