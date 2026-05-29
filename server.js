// File: server.js
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeTransaction } from './utils/fraudEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// API Route for Fraud Analysis
app.post('/api/analyze', (req, res) => {
    try {
        const transactionData = req.body;
        
        // Pass data to our algorithmic engine
        const result = analyzeTransaction(transactionData);
        
        // Artificial delay to simulate complex processing
        setTimeout(() => {
            res.status(200).json(result);
        }, 800);

    } catch (error) {
        console.error("Analysis Error:", error);
        res.status(500).json({ error: "Failed to process transaction" });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`[ SERVER LIVE ] Running at http://localhost:${PORT}`);
});