const axios = require('axios');

const GROQ_API_KEY = process.env.GROQ_API_KEY;

const scrapePage = async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    // Fetch HTML using Axios
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      },
      timeout: 10000,
    });

    const html = response.data;

    // Use Groq to extract metadata
    const groqResponse = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at extracting metadata from HTML. Return ONLY a valid JSON object with the following fields: title, description, logo, url, image, publisher. If a field is missing, return an empty string. The description should be max 240 characters.',
          },
          {
            role: 'user',
            content: `Extract metadata from this HTML for the URL: ${url}\n\nHTML Content (first 5000 characters):\n${html.substring(0, 5000)}`,
          },
        ],
        response_format: { type: 'json_object' },
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const scrapedData = JSON.parse(groqResponse.data.choices[0].message.content);

    // Ensure the structure matches the requirement
    const data = {
      title: scrapedData.title || '',
      description: (scrapedData.description || '').slice(0, 240),
      logo: scrapedData.logo || '',
      url: url,
      image: scrapedData.image || '',
      publisher: scrapedData.publisher || '',
    };

    return res.json(data);
  } catch (error) {
    console.error('Scrape Error:', error.message);
    return res.status(500).json({ error: 'Failed to scrape metadata' });
  }
};

module.exports = {
  scrapePage,
};

