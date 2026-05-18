const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const controller = require('../controllers/auditoria.controller');

router.use(auth);
router.get('/', controller.list);

module.exports = router;
