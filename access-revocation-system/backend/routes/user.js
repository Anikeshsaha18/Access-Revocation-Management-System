const express = require('express');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/me', (req, res) => {
  const { _id, name, email, role, accessStatus } = req.user;
  res.json({ id: _id, name, email, role, accessStatus });
});

router.get('/user/resource', (req, res) => {
  if (req.user.accessStatus !== 'ACTIVE') {
    const code = req.user.accessStatus === 'REVOKED' ? 'ACCESS_REVOKED' : 'ACCESS_NOT_GRANTED';
    return res.status(403).json({ error: code });
  }
  res.json({ data: 'This is protected content' });
});

module.exports = router;   