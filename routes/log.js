import fs from 'fs/promises';
import path from 'path';

export default async function logRoute(req, res) {
    try {
        const logData = req.body;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const logPath = path.join(process.cwd(), 'logs', `${timestamp}.json`);

        await fs.writeFile(logPath, JSON.stringify(logData, null, 2));

        res.json({ success: true, logged_at: timestamp });
    } catch (error) {
        console.error("Log Route Error:", error);
        res.status(500).json({ error: "Failed to save log" });
    }
}
