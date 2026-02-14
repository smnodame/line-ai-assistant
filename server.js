import express from 'express';
import dotenv from 'dotenv';
import replyRoute from './routes/reply.js';
import logRoute from './routes/log.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Routes
app.post('/reply', replyRoute);
app.post('/log', logRoute);

app.get('/', (req, res) => {
    res.send('Anti-Scam Assistant Backend is running.');
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
