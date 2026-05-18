const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const controller = require('../controllers/usuarios.controller');

router.use(auth);
router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.put('/:id/rol', controller.updateRole);
router.delete('/:id', controller.remove);

module.exports = router;
