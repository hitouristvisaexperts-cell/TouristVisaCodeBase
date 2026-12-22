const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');
const { ROLES } = require('../utils/constants');

const {
  getCases,
  getStatus,
  getDocuments,
  updateDocumentPreferences,
  uploadDocument,
  updateDocumentMeta,
  submitDocuments,
  confirmDocument,
  downloadDocument,
  deleteDocument,
  getMeetings,
  getNotifications,
  markNotificationRead,
  getNotes,
  sendSupport,
  raiseEscalation,
  updateFamilyMembers,
  createAddMembersOrder,
  verifyAddMembersPayment,
  raiseFlag,
} = require('../controllers/clientController');
const { getMyInvoices, getMyInvoiceById } = require('../controllers/invoiceController');

router.use(protect, authorize(ROLES.CLIENT));

router.get('/cases', getCases);
router.get('/status', getStatus);
router.get('/documents', getDocuments);
router.put('/documents/preferences', updateDocumentPreferences);
router.post('/documents', uploadLimiter, uploadDocument);
router.post('/documents/submit', submitDocuments);
router.put('/documents/:docId', updateDocumentMeta);
router.put('/documents/:docId/confirm', confirmDocument);
router.get('/documents/:docId/download', downloadDocument);
router.delete('/documents/:docId', deleteDocument);
router.get('/meetings', getMeetings);
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationRead);
router.get('/notes', getNotes);
router.get('/invoices', getMyInvoices);
router.get('/invoices/:id', getMyInvoiceById);
router.post('/support', sendSupport);
router.put('/family-members', updateFamilyMembers);
router.put('/flag', raiseFlag);
router.post('/add-members/create-order', createAddMembersOrder);
router.post('/add-members/verify', verifyAddMembersPayment);
router.post(
  '/escalate',
  [
    body('type').notEmpty().withMessage('type required'),
    body('message').trim().notEmpty().withMessage('message required'),
  ],
  validate,
  raiseEscalation
);

module.exports = router;
