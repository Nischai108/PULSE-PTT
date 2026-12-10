const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });
const channels = new Map();

function broadcastPeers(channelCode) {
  const room = channels.get(channelCode);
  if (!room) return;
  const peers = Array.from(room).map((c, idx) => ({
    id: String(idx + 1),
    name: c.name,
    distanceMeters: 18 + idx * 45,
    medium: c.medium,
    hops: 1,
    status: 'READY',
  }));
  const payload = JSON.stringify({ type: 'PEERS', peers });
  room.forEach((c) => {
    if (c.ws.readyState === WebSocket.OPEN) {
      c.ws.send(payload);
    }
  });
}

wss.on('connection', (ws) => {
  let currentClient = null;
  let currentChannel = null;

  ws.on('message', (raw) => {
    const msg = JSON.parse(raw.toString());
    if (msg.type === 'JOIN') {
      currentChannel = msg.channel;
      currentClient = { ws, name: msg.name, medium: msg.medium };
      if (!channels.has(currentChannel)) channels.set(currentChannel, new Set());
      channels.get(currentChannel).add(currentClient);
      broadcastPeers(currentChannel);
      return;
    }
    const room = channels.get(msg.channel);
    if (!room) return;
    room.forEach((client) => {
      if (client.ws !== ws && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify(msg));
      }
    });
  });

  ws.on('close', () => {
    if (currentChannel && currentClient && channels.has(currentChannel)) {
      channels.get(currentChannel).delete(currentClient);
      broadcastPeers(currentChannel);
    }
  });
});

console.log('PULSE PTT Relay Server running on ws://0.0.0.0:8080');
