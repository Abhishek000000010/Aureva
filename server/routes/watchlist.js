const express = require('express');
const router = express.Router();
const Watchlist = require('../models/Watchlist');
const auth = require('../middleware/auth');

// GET /api/watchlist
router.get('/', auth, async (req, res) => {
  try {
    const items = await Watchlist.find({ userId: req.userId }).sort({ addedAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch watchlist' });
  }
});

// POST /api/watchlist
router.post('/', auth, async (req, res) => {
  const { schemeCode, schemeName } = req.body;

  if (!schemeCode || !schemeName) {
    return res.status(400).json({ error: 'schemeCode and schemeName are required' });
  }

  try {
    const item = new Watchlist({ schemeCode: String(schemeCode), schemeName, userId: req.userId });
    await item.save();
    res.status(201).json(item);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Scheme already in watchlist' });
    }
    res.status(500).json({ error: 'Failed to add to watchlist' });
  }
});

// DELETE /api/watchlist/:schemeCode
router.delete('/:schemeCode', auth, async (req, res) => {
  try {
    const result = await Watchlist.findOneAndDelete({
      schemeCode: req.params.schemeCode,
      userId: req.userId,
    });
    if (!result) return res.status(404).json({ error: 'Scheme not found' });
    res.json({ message: 'Removed from watchlist' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove from watchlist' });
  }
});

module.exports = router;
