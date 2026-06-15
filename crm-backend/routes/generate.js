const express = require('express');
const router = express.Router();
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/', async (req, res) => {
  const { goal } = req.body;
  if (!goal) return res.status(400).json({ error: 'Goal is required' });

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return res.json({
      email: `Subject: We miss you!\n\nHey there,\n\n${goal}\n\nCheers,\nYour Brand`,
      sms: `Hey! ${goal}. Reply STOP to opt out.`,
      whatsapp: `Hi! 👋\n${goal}\nLet us know if you have any questions!`,
      rcs: `Hello!\n${goal}\nTap here to learn more.`
    });
  }

  try {
    const prompt = `
    You are an expert copywriter for a D2C brand. 
    The marketer wants to create a campaign with the following goal: "${goal}"
    
    Generate 4 distinct, personalized message templates for this campaign:
    1. A short, engaging Email (include subject line).
    2. A brief SMS message.
    3. A conversational WhatsApp message (feel free to use emojis).
    4. An RCS message.
    
    Return the response as a JSON object with keys "email", "sms", "whatsapp", and "rcs".
    Do not include markdown blocks, just return valid JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let jsonStr = response.text.trim();
    // Strip markdown code fences (```json ... ``` or ``` ... ```)
    jsonStr = jsonStr.replace(/^```(?:json|JSON)?\s*/i, '').replace(/\s*```\s*$/g, '').trim();
    
    const templates = JSON.parse(jsonStr);
    res.json(templates);
  } catch (err) {
    console.error('Message generation error:', err);
    res.status(500).json({ error: 'Failed to generate messages' });
  }
});

module.exports = router;
