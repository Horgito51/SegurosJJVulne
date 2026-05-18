const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const controller = require('../controllers/trabajadores.controller');

router.use(auth);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
