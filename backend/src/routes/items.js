const express = require('express');
const router = express.Router();
const { readItems, writeItems } = require('../utils/dataStore');

function parsePositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const data = await readItems();
    const { q } = req.query;
    const page = parsePositiveInteger(req.query.page, 1);
    const pageSize = Math.min(parsePositiveInteger(req.query.limit, 50), 100);
    let results = data;

    if (q) {
      const query = q.trim().toLowerCase();
      results = results.filter((item) => {
        return [item.name, item.category]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      });
    }

    const total = results.length;
    const totalPages = Math.max(Math.ceil(total / pageSize), 1);
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    const items = results.slice(start, start + pageSize);

    res.json({
      items,
      page: safePage,
      pageSize,
      total,
      totalPages,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readItems();
    const item = data.find(i => i.id === parseInt(req.params.id));
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const item = req.body;
    const data = await readItems();
    item.id = Date.now();
    data.push(item);
    await writeItems(data);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
