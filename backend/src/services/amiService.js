const AsteriskManager = require('asterisk-manager');
const config = require('../config/asterisk');

let ami;
let listeners = new Set();

function connect() {
  ami = new AsteriskManager(
    config.ami.port,
    config.ami.host,
    config.ami.user,
    config.ami.password,
    true
  );

  ami.keepConnected();

  ami.on('managerevent', (event) => {
    listeners.forEach(fn => fn(event));
  });

  ami.on('connect', () => console.log('✅ AMI connected'));
  ami.on('error',   (err) => console.error('❌ AMI error:', err.message));

  return ami;
}

function addListener(fn) { listeners.add(fn); }
function removeListener(fn) { listeners.delete(fn); }
function getAmi() { return ami; }

module.exports = { connect, addListener, removeListener, getAmi };
