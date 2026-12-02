const router = require('express').Router();
const controller = require('./users.controller');
const { protect } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');
const { validate } = require('../../middleware/validate');
const { createUserSchema, updateUserSchema, resetPasswordSchema } = require('./users.validation');

router.use(protect);

router.get('/', authorize('ADMIN'), controller.findAll);
router.post('/', authorize('ADMIN'), validate(createUserSchema), controller.create);
router.get('/:id', authorize('ADMIN'), controller.findById);
router.patch('/:id', authorize('ADMIN'), validate(updateUserSchema), controller.update);
router.patch('/:id/reset-password', authorize('ADMIN'), validate(resetPasswordSchema), controller.resetPassword);
router.delete('/:id', authorize('ADMIN'), controller.remove);

module.exports = router;
