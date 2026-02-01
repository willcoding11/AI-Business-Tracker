const express = require('express');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { message, businesses } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const GROQ_API_KEY = process.env.GROQ_API_KEY;

    if (!GROQ_API_KEY) {
      console.error('GROQ_API_KEY is not set');
      return res.status(500).json({ error: 'API key not configured' });
    }

    // Summarize businesses with more details for filtering
    let businessContext = 'The user has no businesses in their tracker yet.';
    if (businesses && businesses.length > 0) {
      const summaries = businesses.map(b => {
        const years = b.yearsInBusiness ? `${b.yearsInBusiness} years old` : 'age unknown';
        return `- ${b.name}: ${b.industry || 'Unknown industry'}, ${b.estimatedRevenue || 'Unknown revenue'}, ${years}`;
      }).join('\n');
      businessContext = `The user has ${businesses.length} businesses in their tracker:\n${summaries}`;
    }

    const systemPrompt = `You are an AI assistant for a business tracker application. You help users:
- Find and discover new businesses to research
- Analyze and compare businesses in their tracker
- Filter and organize businesses by various criteria
- Answer questions about specific businesses
- Suggest similar businesses or competitors
- Provide insights about industries and markets

${businessContext}

AVAILABLE FILTER OPTIONS:
- Industries: Based on businesses in the tracker
- Revenue ranges: "Under $100K", "$100K - $500K", "$500K - $1M", "$1M - $5M", "$5M - $10M", "Over $10M"
- Age ranges: "Under 5 years", "5-10 years", "10-25 years", "25-50 years", "Over 50 years"

When the user asks to filter, show, or find businesses by criteria, include a JSON block:
\`\`\`filter
{"type": "industry", "value": "Restaurant"}
\`\`\`
OR
\`\`\`filter
{"type": "revenue", "value": "$1M - $5M"}
\`\`\`
OR
\`\`\`filter
{"type": "age", "value": "Over 50 years"}
\`\`\`
OR for text search:
\`\`\`filter
{"type": "search", "value": "coffee"}
\`\`\`
OR to clear filters:
\`\`\`filter
{"type": "clear"}
\`\`\`

When suggesting new businesses to add, include a JSON block:
\`\`\`suggest
["Business Name 1", "Business Name 2"]
\`\`\`

Be helpful, concise, and actionable. Apply filters when the user asks things like "show me restaurants", "filter by tech companies", "which businesses are over 50 years old", etc.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 1024
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Groq API error:', response.status, errorText);
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || 'Sorry, I could not process your request.';

    // Parse filter commands - try multiple patterns
    let filter = null;
    const filterPatterns = [
      /```filter\n([\s\S]*?)\n```/,
      /```filter\s*([\s\S]*?)```/,
      /\{"type"\s*:\s*"(industry|revenue|age|search|clear)"[^}]*\}/
    ];

    for (const pattern of filterPatterns) {
      const filterMatch = content.match(pattern);
      if (filterMatch) {
        try {
          // If it's the last pattern, the match itself is the JSON
          const jsonStr = filterMatch[1] || filterMatch[0];
          // Clean up the JSON string
          const cleanJson = jsonStr.trim().replace(/^[^{]*/, '').replace(/[^}]*$/, '');
          if (cleanJson.startsWith('{')) {
            filter = JSON.parse(cleanJson);
            break;
          }
        } catch (e) {
          // Try next pattern
        }
      }
    }

    // Parse suggestions - try multiple patterns
    let suggestions = null;
    const suggestPatterns = [
      /```suggest\n([\s\S]*?)\n```/,
      /```suggest\s*([\s\S]*?)```/,
      /\["\s*[^"]+"\s*(?:,\s*"[^"]+"\s*)*\]/
    ];

    for (const pattern of suggestPatterns) {
      const suggestMatch = content.match(pattern);
      if (suggestMatch) {
        try {
          const jsonStr = suggestMatch[1] || suggestMatch[0];
          const cleanJson = jsonStr.trim();
          if (cleanJson.startsWith('[')) {
            suggestions = JSON.parse(cleanJson);
            break;
          }
        } catch (e) {
          // Try next pattern
        }
      }
    }

    // Clean content of JSON blocks for display
    const cleanContent = content
      .replace(/```filter\n[\s\S]*?\n```/g, '')
      .replace(/```suggest\n[\s\S]*?\n```/g, '')
      .replace(/```json\n[\s\S]*?\n```/g, '')
      .trim();

    res.json({
      message: cleanContent,
      filter,
      suggestions
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process chat message' });
  }
});

module.exports = router;
