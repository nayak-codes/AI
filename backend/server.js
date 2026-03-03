const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const chatRoute = require('./routes/chat');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/chat', chatRoute);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', model: process.env.MODEL, timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🤖 Rolexa AI Backend running on http://localhost:${PORT}`);
    console.log(`🧠 Model: ${process.env.MODEL}`);
    console.log(`🔗 Ollama: ${process.env.OLLAMA_HOST}`);
    console.log(`\n✅ Ready to chat!\n`);
});
