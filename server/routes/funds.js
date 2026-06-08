const express = require('express');
const router = express.Router();
const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 3600 }); // 1-hour cache

// GET /api/funds/search?q=query
router.get('/search', async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) {
    return res.status(400).json({ error: 'Query must be at least 2 characters' });
  }

  const normalizedQuery = q.trim().toLowerCase();
  const cacheKey = `search_${normalizedQuery}`;

  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  try {
    const response = await axios.get(`https://api.mfapi.in/mf/search?q=${encodeURIComponent(normalizedQuery)}`);
    cache.set(cacheKey, response.data, 3600); // Cache search results for 1 hour
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch search results' });
  }
});

// GET /api/funds/:schemeCode
router.get('/:schemeCode', async (req, res) => {
  const { schemeCode } = req.params;
  const cacheKey = `fund_${schemeCode}`;

  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  try {
    const response = await axios.get(`https://api.mfapi.in/mf/${schemeCode}`);
    cache.set(cacheKey, response.data);
    res.json(response.data);
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'Scheme not found' });
    }
    res.status(500).json({ error: 'Failed to fetch fund data' });
  }
});

module.exports = router;
