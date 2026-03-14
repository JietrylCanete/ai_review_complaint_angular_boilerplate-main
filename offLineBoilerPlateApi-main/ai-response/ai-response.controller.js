const express = require('express');
const router = express.Router();
const authorize = require('_middleware/authorize');
const { generateResponse } = require('../_services/ai-gemini.service');
router.post('/generate', authorize(), async (req, res) => {
    try {
        const { message, category } = req.body;
        
        console.log('Received request:', 
            { 
            category, 
            messageLength: message?.length,
            userId: req.user?.AccountId 
        });

        // Validate input
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Generate response using the SDK
        const aiResponse = await generateResponse(message, category);

        res.json({ response: aiResponse });

    } catch (err) {
        console.error('❌ Error in generateResponse:', err);
        res.status(500).json({ 
            error: err.message || 'Failed to generate AI response'
        });
    }
});

module.exports = router;