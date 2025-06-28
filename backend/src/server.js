// backend/src/server.js
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = process.env.PORT || 3000;

// Fix __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../../frontend')));

// Serve dictionary JSON files under /data/
app.use('/data', express.static(path.join(__dirname, '../../dictionary')));

// Catch-all: serve index.html for SPA routing support
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`Just Words server running at http://localhost:${PORT}`);
});
