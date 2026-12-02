const router = require('express').Router();
const c = require('./fracture-scans.controller');
const { protect } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

router.use(protect);
router.get('/', authorize('DOCTOR', 'PATIENT'), c.getScans);
router.get('/:id', authorize('DOCTOR', 'PATIENT'), c.getScan);
router.post('/analyze', authorize('DOCTOR'), c.analyzeScan);
router.post('/:id/send', authorize('DOCTOR'), c.sendScan);

module.exports = router;
