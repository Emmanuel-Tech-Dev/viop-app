const { WebSocketServer } = require('ws');
const jwt = require('jsonwebtoken');
const amiService = require('./amiService');

let wss;
const clients = new Map(); // userId -> ws

function init(server) {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    const url    = new URL(req.url, 'http://localhost');
    const token  = url.searchParams.get('token');

    try {
      const user = jwt.verify(token, process.env.JWT_SECRET);
      clients.set(user.id, ws);
      console.log(`🔌 WS connected: user ${user.id} (ext ${user.extension})`);

      ws.on('close', () => {
        clients.delete(user.id);
        console.log(`🔌 WS disconnected: user ${user.id}`);
      });
    } catch {
      ws.close(1008, 'Invalid token');
    }
  });

  // Bridge AMI events to the right client
  amiService.addListener((event) => {
    const ext = event.calleridnum || event.exten;
    clients.forEach((ws, userId) => {
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(event));
      }
    });
  });
}

function sendToUser(userId, data) {
  const ws = clients.get(userId);
  if (ws && ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

module.exports = { init, sendToUser };
