const express = require('express');
const cors = require('cors');
const { db, init, seedIfEmpty } = require('./db');

init();
seedIfEmpty();

const app = express();
app.use(cors());
app.use(express.json());

// POST /api/events
app.post('/api/events', (req, res) => {
  const { videoId, eventType, timestamp } = req.body;
  if (!videoId || !eventType) return res.status(400).json({ error: 'videoId and eventType required' });

  try {
    const stmt = db.prepare("INSERT INTO engagement_events (video_id, event_type, timestamp) VALUES (?, ?, COALESCE(?, datetime('now')))"
    );
    const result = stmt.run(videoId, eventType, timestamp);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to insert event' });
  }
});

// GET /api/analytics/videos?page=1&limit=10
app.get('/api/analytics/videos', (req, res) => {
  const page = Math.max(1, parseInt(req.query.page || '1'));
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '10')));
  const offset = (page - 1) * limit;

  try {
    const total = db.prepare('SELECT COUNT(*) AS c FROM videos').get().c;

    const rows = db.prepare(`
      SELECT
        v.id,
        v.title,
        v.video_url AS videoUrl,
        p.id AS productId,
        p.name AS productName,
        p.price,
        COALESCE(SUM(CASE WHEN ee.event_type = 'view' THEN 1 ELSE 0 END), 0) AS views,
        COALESCE(SUM(CASE WHEN ee.event_type = 'click' THEN 1 ELSE 0 END), 0) AS clicks,
        COALESCE(SUM(CASE WHEN ee.event_type = 'add_to_cart' THEN 1 ELSE 0 END), 0) AS add_to_carts
      FROM videos v
      JOIN products p ON p.id = v.product_id
      LEFT JOIN engagement_events ee ON ee.video_id = v.id
      GROUP BY v.id
      ORDER BY views DESC
      LIMIT ? OFFSET ?
    `).all(limit, offset);

    res.json({ page, limit, total, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to fetch analytics' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
