require('dotenv').config();
const express    = require('express');
const http       = require('http');
const cors       = require('cors');
const amiService = require('./services/amiService');
const eventBridge = require('./services/eventBridge');

const app    = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/users',       require('./routes/users'));
app.use('/api/contacts',    require('./routes/contacts'));
app.use('/api/calls',       require('./routes/calls'));
app.use('/api/voicemail',   require('./routes/voicemail'));
app.use('/api/conferences', require('./routes/conferences'));
app.use('/api/admin',       require('./routes/admin'));

app.get('/health', (_, res) => res.json({ status: 'ok' }));

// Start services
amiService.connect();
eventBridge.init(server);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
