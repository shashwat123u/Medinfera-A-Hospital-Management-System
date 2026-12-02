const router = require('express').Router();
const c = require('./appointments.controller');
const { protect } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');
const { validate } = require('../../middleware/validate');
const {
  createAppointmentSchema, updateAppointmentSchema,
  updateStatusSchema, rescheduleSchema,
} = require('./appointments.validation');

const STAFF = ['SUPER_ADMIN','ADMIN','DOCTOR','RECEPTIONIST','NURSE','BILLING','STAFF'];

router.use(protect);

router.get('/', authorize(...STAFF, 'PATIENT'), c.findAll);
router.post('/', authorize('STAFF'), validate(createAppointmentSchema), c.create);
router.get('/slots/:doctorId', authorize(...STAFF), c.getSlots);
router.get('/:id/no-show-risk', authorize(...STAFF), c.getNoShowRisk);
router.get('/:id', authorize(...STAFF, 'PATIENT'), c.findById);
router.patch('/:id/status', authorize('STAFF'), validate(updateStatusSchema), c.updateStatus);
router.post('/:id/reschedule', authorize('STAFF'), validate(rescheduleSchema), c.reschedule);

module.exports = router;
