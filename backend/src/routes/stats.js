const express = require('express');
const router = express.Router();
const { getItemsFileStats, readItems } = require('../utils/dataStore');
const { mean } = require('../utils/stats');

let cachedStats = null;
let cachedMtimeMs = null;

async function getStats() {
  const fileStats = await getItemsFileStats();

  if (cachedStats && cachedMtimeMs === fileStats.mtimeMs) {
    return cachedStats;
  }

  const items = await readItems();
  cachedStats = {
    total: items.length,
    averagePrice: items.length ? mean(items.map((item) => item.price)) : 0,
  };
  cachedMtimeMs = fileStats.mtimeMs;

  return cachedStats;
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    const stats = await getStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
