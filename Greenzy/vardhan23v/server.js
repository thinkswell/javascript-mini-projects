#!/usr/bin/env node

// Simple Node.js HTTP server for Greenzy
// - Serves static files
// - Logs logins and purchases into text files

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8000;
const ROOT_DIR = __dirname;
const LOG_DIR = path.join(ROOT_DIR, 'logs');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const EVENT_LOG_FILE = 'all_events.csv';
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const CSV_HEADERS = ['event_type', 'timestamp', 'username', 'user_type', 'details'];

// Ensure directories exist
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR);
}
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

function sendFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(content);
  });
}

function getContentType(filePath) {
  if (filePath.endsWith('.html')) return 'text/html';
  if (filePath.endsWith('.css')) return 'text/css';
  if (filePath.endsWith('.js')) return 'application/javascript';
  if (filePath.endsWith('.png')) return 'image/png';
  if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) return 'image/jpeg';
  if (filePath.endsWith('.svg')) return 'image/svg+xml';
  if (filePath.endsWith('.ico')) return 'image/x-icon';
  return 'text/plain';
}

function ensureCsvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, CSV_HEADERS.join(',') + '\n', 'utf8');
  }
}

function formatCsvValue(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function appendCsvRow(rowData) {
  const filePath = path.join(LOG_DIR, EVENT_LOG_FILE);
  ensureCsvFile(filePath);
  const row = CSV_HEADERS.map(header => formatCsvValue(rowData[header] || '')).join(',') + '\n';
  fs.appendFile(filePath, row, (err) => {
    if (err) {
      console.error('Error writing CSV log', err);
    }
  });
}

function appendEvent(eventType, dataObj = {}) {
  const rowData = {
    event_type: eventType,
    timestamp: new Date().toISOString(),
    username: dataObj.username || '',
    user_type: dataObj.user_type || '',
    details: JSON.stringify(dataObj)
  };
  appendCsvRow(rowData);
}

function handleApi(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  let body = '';
  req.on('data', (chunk) => {
    body += chunk.toString();
    if (body.length > 1e6) {
      req.connection.destroy();
    }
  });

  req.on('end', () => {
    let data = {};
    try {
      if (body) data = JSON.parse(body);
    } catch (e) {
      // ignore parse errors
    }

    if (req.url === '/api/log-login' && req.method === 'POST') {
      appendEvent('login', data);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.url === '/api/log-logout' && req.method === 'POST') {
      appendEvent('logout', data);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.url === '/api/log-purchase' && req.method === 'POST') {
      appendEvent('purchase', data);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.url === '/api/log-register' && req.method === 'POST') {
      appendEvent('register', data);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    // Products API
    if (req.url === '/api/products' && req.method === 'GET') {
      let products = [];
      if (fs.existsSync(PRODUCTS_FILE)) {
        try {
          const content = fs.readFileSync(PRODUCTS_FILE, 'utf8');
          products = JSON.parse(content);
        } catch (e) {
          console.error('Error reading products file:', e);
        }
      }
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(JSON.stringify(products));
      return;
    }

    if (req.url === '/api/products' && req.method === 'POST') {
      let products = [];
      if (fs.existsSync(PRODUCTS_FILE)) {
        try {
          const content = fs.readFileSync(PRODUCTS_FILE, 'utf8');
          products = JSON.parse(content);
        } catch (e) {
          console.error('Error reading products file:', e);
        }
      }

      // If data is an array, replace all products. If it's a single product, add/update it.
      if (Array.isArray(data)) {
        products = data;
      } else if (data.id) {
        // Update or add product
        const idx = products.findIndex(p => p.id === data.id);
        if (idx >= 0) {
          products[idx] = data;
        } else {
          products.push(data);
        }
      } else if (data.action === 'delete' && data.productId) {
        // Delete product
        products = products.filter(p => p.id !== data.productId);
      }

      try {
        fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf8');
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify({ ok: true, products }));
      } catch (e) {
        console.error('Error writing products file:', e);
        res.writeHead(500, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify({ error: 'Failed to save products' }));
      }
      return;
    }

    res.writeHead(404, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(JSON.stringify({ error: 'Not found' }));
  });
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/')) {
    return handleApi(req, res);
  }

  let reqPath = req.url.split('?')[0];
  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }

  const filePath = path.join(ROOT_DIR, reqPath);
  const contentType = getContentType(filePath);
  sendFile(res, filePath, contentType);
});

server.listen(PORT, () => {
  console.log(`🌱 Greenzy Node server running at http://localhost:${PORT}`);
  console.log(`Open http://localhost:${PORT}/index.html in your browser`);
});


