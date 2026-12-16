const express = require('express');
const User = require('../models/User');
const AccessLog = require('../models/AccessLog');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();
router.use(protect, adminOnly);

router.put('/bulk', async (req, res, next) => {
  try {
    const { userIds, reason } = req.body || {};
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ error: 'userIds array is required' });
    }

    const users = await User.find({ _id: { $in: userIds }, role: 'USER' });
    if (users.length === 0) {
      return res.status(404).json({ error: 'No valid users found' });
    }

    const ids = users.map(user => user._id);
    const updated = await User.updateMany(
      { _id: { $in: ids }, role: 'USER' },
      { $set: { accessStatus: 'REVOKED' } }
    );

    await AccessLog.insertMany(users.map(user => ({
      userId: user._id,
      action: 'REVOKED',
      reason: reason || 'Bulk revocation',
      performedBy: req.user._id
    })));

    res.json({
      message: `Access revoked for ${updated.modifiedCount} user(s)`,
      revokedCount: updated.modifiedCount
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
