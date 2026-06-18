import express from 'express'
import authMiddleware from '../middleware/auth.js'
import invoiceController from '../controllers/invoiceController.js'

const router = express.Router()

router.get('/', authMiddleware, invoiceController.getInvoices)
router.post('/from-stay/:stayId', authMiddleware, invoiceController.createFromStay)

export default router
