import { analyzeTransaction } from '../utils/fraudEngine.js';

export default function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({
            error: 'Method Not Allowed'
        });
    }

    try {
        const result = analyzeTransaction(req.body);

        res.status(200).json(result);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to process transaction'
        });
    }
}