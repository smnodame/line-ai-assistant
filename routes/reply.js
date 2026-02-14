import { getRefusalReply } from '../services/ai.js';

export default async function replyRoute(req, res) {
    try {
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({ error: "Invalid messages format" });
        }

        const reply = await getRefusalReply(messages);
        res.json({ reply });
    } catch (error) {
        console.error("Reply Route Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
}
