const express = require('express');
const { login, adminRegister } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.post('/login', login);
router.post('/admin-register',adminRegister)


module.exports = router;