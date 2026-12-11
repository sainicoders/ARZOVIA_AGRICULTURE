import { Router } from 'express';
import { protect, adminOnly, customerOnly } from '../middleware.js';
import {
  listQuotations, listMyQuotations, getQuotation, createQuotation,
  updateQuotation, updateQuotationStatus, emailQuotation, sendLegacy, respondToQuotation
} from '../controllers/quotationController.js';

const router = Router();
router.get('/', protect, adminOnly, listQuotations);
router.get('/mine', protect, customerOnly, listMyQuotations);
router.get('/:id', protect, getQuotation);
router.post('/', protect, adminOnly, createQuotation);
router.put('/:id', protect, adminOnly, updateQuotation);
router.patch('/:id/status', protect, adminOnly, updateQuotationStatus);
router.post('/:id/send-email', protect, adminOnly, emailQuotation);
router.patch('/:id/response', protect, customerOnly, respondToQuotation);
router.patch('/:id/send', protect, adminOnly, sendLegacy);
export default router;
