const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Parse natural language to MongoDB query
router.post('/', async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Query is required' });

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    // Mock response if no API key — parse common patterns
    console.log("Mocking segment query due to missing Gemini API key:", query);
    let mockQuery = {};
    const lowerQuery = query.toLowerCase();

    // City matching
    const cityMatch = lowerQuery.match(/(?:from|in|city)\s+(\w+)/);
    if (cityMatch) mockQuery.city = { $regex: cityMatch[1], $options: 'i' };

    // Spent more/above/greater than X
    const spentMoreMatch = lowerQuery.match(/spent\s+(?:more|above|greater|over)\s+(?:than\s+)?(\d+)/);
    if (spentMoreMatch) mockQuery.totalSpent = { $gt: Number(spentMoreMatch[1]) };

    // Spent less/below/under X
    const spentLessMatch = lowerQuery.match(/spent\s+(?:less|below|under)\s+(?:than\s+)?(\d+)/);
    if (spentLessMatch) mockQuery.totalSpent = { $lt: Number(spentLessMatch[1]) };

    // Inactive for N days
    const inactiveMatch = lowerQuery.match(/inactive\s+(?:for\s+)?(\d+)\s*days/);
    if (inactiveMatch) {
      const d = new Date();
      d.setDate(d.getDate() - Number(inactiveMatch[1]));
      mockQuery.lastPurchaseDate = { $lt: d };
    }

    const customers = await Customer.find(mockQuery);
    return res.json({ criteria: query, filter: mockQuery, matchedCount: customers.length, customers });
  }

  try {
    const prompt = `
    You are a MongoDB expert. Given a user's natural language request to segment their customers, output a JSON object representing the MongoDB query filter.
    
    Schema for Customer:
    - name (String)
    - email (String)
    - phone (String)
    - city (String)
    - totalSpent (Number)
    - lastPurchaseDate (Date)
    
    Example 1:
    Input: "Customers who spent more than 5000"
    Output: { "totalSpent": { "$gt": 5000 } }
    
    Example 2:
    Input: "Customers from Delhi who spent above 10000"
    Output: { "city": { "$regex": "Delhi", "$options": "i" }, "totalSpent": { "$gt": 10000 } }
    
    Example 3:
    Input: "Customers inactive for 60 days"
    Output: { "lastPurchaseDate": { "$lt": "Date(Date.now() - 60 * 24 * 60 * 60 * 1000)" } }
    
    Input: "${query}"
    
    Return ONLY valid JSON (no markdown formatting, no backticks).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let jsonStr = response.text.trim();
    // Strip markdown code fences (```json ... ``` or ``` ... ```)
    jsonStr = jsonStr.replace(/^```(?:json|JSON)?\s*/i, '').replace(/\s*```\s*$/g, '').trim();
    
    // Parse the JSON. We need to handle Date logic carefully if AI sends it as a string
    let filter = JSON.parse(jsonStr);
    
    // Clean up dates if the AI returned the pseudo code string
    if (filter.lastPurchaseDate && filter.lastPurchaseDate.$lt && typeof filter.lastPurchaseDate.$lt === 'string' && filter.lastPurchaseDate.$lt.includes('Date.now()')) {
        const match = query.match(/(\d+)\s*days/);
        const days = match ? parseInt(match[1]) : 60;
        const d = new Date();
        d.setDate(d.getDate() - days);
        filter.lastPurchaseDate.$lt = d;
    }

    const customers = await Customer.find(filter);
    res.json({ criteria: query, filter, matchedCount: customers.length, customers });
  } catch (err) {
    console.error('Segmentation error:', err);
    res.status(500).json({ error: 'Failed to segment audience' });
  }
});

module.exports = router;
