const config = require('../config/asterisk');

const baseURL = `${config.ari.url}/ari`;
const auth = Buffer.from(`${config.ari.user}:${config.ari.password}`).toString('base64');

async function ariRequest(method, path, body = null) {
  const res = await fetch(`${baseURL}${path}`, {
    method,
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : null,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ARI ${method} ${path} failed: ${err}`);
  }

  return res.status === 204 ? null : res.json();
}

const ari = {
  get:    (path)         => ariRequest('GET',    path),
  post:   (path, body)   => ariRequest('POST',   path, body),
  delete: (path)         => ariRequest('DELETE', path),
  put:    (path, body)   => ariRequest('PUT',    path, body),
};

// ── Call helpers ──────────────────────────────────────
ari.originateCall = (from, to) =>
  ari.post('/channels', {
    endpoint:  `PJSIP/${to}`,
    callerId:  from,
    app:       config.ari.app,
    variables: { FROM_EXT: from, TO_EXT: to },
  });

ari.hangupChannel = (channelId) =>
  ari.delete(`/channels/${channelId}`);

ari.getActiveChannels = () =>
  ari.get('/channels');

// ── Conference helpers ────────────────────────────────
ari.getBridge = (bridgeId) =>
  ari.get(`/bridges/${bridgeId}`);

ari.createBridge = (name) =>
  ari.post('/bridges', { type: 'mixing', name });

ari.addChannelToBridge = (bridgeId, channelId) =>
  ari.post(`/bridges/${bridgeId}/addChannel`, { channel: channelId });

ari.removeChannelFromBridge = (bridgeId, channelId) =>
  ari.post(`/bridges/${bridgeId}/removeChannel`, { channel: channelId });

module.exports = ari;
