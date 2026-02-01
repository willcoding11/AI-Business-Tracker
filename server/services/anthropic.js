async function searchWeb(query) {
  const SERPER_API_KEY = process.env.SERPER_API_KEY;

  if (!SERPER_API_KEY) {
    console.log('No Serper API key, skipping web search');
    return null;
  }

  try {
    const response = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': SERPER_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        q: query,
        num: 10
      })
    });

    if (!response.ok) {
      console.error('Serper API error:', response.status);
      return null;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Web search error:', error);
    return null;
  }
}

async function researchBusiness(businessName) {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

  // First, search the web for this business
  console.log(`Searching web for: ${businessName}`);
  const searchResults = await searchWeb(`${businessName} business company info`);

  // Also search for LinkedIn
  console.log(`Searching LinkedIn for: ${businessName}`);
  const linkedInResults = await searchWeb(`${businessName} site:linkedin.com/company`);

  let webContext = '';
  if (searchResults) {
    const organic = searchResults.organic || [];
    const knowledgeGraph = searchResults.knowledgeGraph;

    if (knowledgeGraph) {
      webContext += `\n\nKnowledge Graph Info:\n`;
      webContext += `Title: ${knowledgeGraph.title || 'N/A'}\n`;
      webContext += `Type: ${knowledgeGraph.type || 'N/A'}\n`;
      webContext += `Description: ${knowledgeGraph.description || 'N/A'}\n`;
      if (knowledgeGraph.attributes) {
        webContext += `Attributes: ${JSON.stringify(knowledgeGraph.attributes)}\n`;
      }
    }

    if (organic.length > 0) {
      webContext += `\n\nWeb Search Results:\n`;
      organic.slice(0, 8).forEach((result, i) => {
        webContext += `\n${i + 1}. ${result.title}\n`;
        webContext += `   URL: ${result.link}\n`;
        webContext += `   ${result.snippet}\n`;
      });
    }
  }

  // Add LinkedIn results
  if (linkedInResults && linkedInResults.organic && linkedInResults.organic.length > 0) {
    webContext += `\n\nLinkedIn Search Results:\n`;
    linkedInResults.organic.slice(0, 3).forEach((result, i) => {
      webContext += `\n${i + 1}. ${result.title}\n`;
      webContext += `   URL: ${result.link}\n`;
      webContext += `   ${result.snippet}\n`;
    });
  }

  const prompt = `You are a business research expert. Research the business "${businessName}" using the web search results provided below.

${webContext ? `=== WEB SEARCH RESULTS ===${webContext}\n=== END SEARCH RESULTS ===` : '(No web search results available)'}

Using the search results above (if available) and your knowledge, provide detailed information about this business.

IMPORTANT RULES:
- Use REAL information from the search results when available
- For any missing details, provide your best estimate based on the business type and industry
- Never say "Unknown" - always provide an estimate or likely value
- Include the actual website, phone, address if found in search results
- Be specific and accurate based on the search data

Return ONLY valid JSON with this structure (no other text):
{
  "name": "Official company name",
  "founded": "Year founded or estimated",
  "yearsInBusiness": number or estimate,
  "currentOwnership": "Owner name or ownership type",
  "ownershipHistory": "Ownership history or founding story",
  "industry": "Primary industry/sector",
  "description": "2-3 sentence description based on search results",
  "estimatedRevenue": "Revenue estimate with reasoning",
  "contact": {
    "phone": "Actual phone if found, or likely format",
    "email": "Actual email if found, or likely format",
    "website": "Actual website URL from search results",
    "address": "Actual address if found",
    "linkedin": "LinkedIn company page URL if found, or null"
  }
}`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2048
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Groq API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      parsed.name = parsed.name || businessName;
      return parsed;
    }

    return createFallback(businessName);
  } catch (error) {
    console.error('Groq API error:', error);
    throw error;
  }
}

function createFallback(businessName) {
  const slug = businessName.toLowerCase().replace(/[^a-z0-9]+/g, '');
  return {
    name: businessName,
    founded: 'Research pending',
    yearsInBusiness: null,
    currentOwnership: 'Research pending',
    ownershipHistory: 'Research pending',
    industry: 'Research pending',
    description: 'Detailed research could not be completed. Please try again.',
    estimatedRevenue: 'Research pending',
    contact: {
      phone: 'Research pending',
      email: `info@${slug}.com`,
      website: `https://${slug}.com`,
      address: 'Research pending',
      linkedin: null
    }
  };
}

module.exports = { researchBusiness };
