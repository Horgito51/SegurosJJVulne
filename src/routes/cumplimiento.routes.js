const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const controller = require('../controllers/cumplimiento.controller');

router.use(auth);
router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);

module.exports = router;
