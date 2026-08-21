// api/boomber.js - Vercel Serverless Function
// URL: https://your-app.vercel.app/api/boomber?num=03323554xx1

export default async function handler(req, res) {
  // CORS headers for your frontend
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    // Get phone number from query
    const { num } = req.query;
    if (!num) {
      return res.status(400).json({ 
        error: 'Missing phone number',
        hint: 'Use ?num=03323554xx1'
      });
    }

    // ----- HIDDEN REAL API -----
    const REAL_API_URL = 'https://sm-s-boomber-a.faizankhichi.me/?num=' + encodeURIComponent(num);
    
    console.log(`[🩻] Forwarding to: ${REAL_API_URL}`);
    
    // Call real API with timeout
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000); // 15 sec timeout
    
    const response = await fetch(REAL_API_URL, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      }
    });
    
    clearTimeout(timeout);
    
    if (!response.ok) {
      throw new Error(`Real API returned ${response.status}`);
    }
    
    const data = await response.json();
    
    // ----- MODIFY RESPONSE (Optional) -----
    // 1. Add your own branding
    data.ProxyBy = "Shadow API - Butter's Shield";
    data.Timestamp = new Date().toISOString();
    data.RequestedNumber = num;
    
    // 2. Remove sensitive fields if any
    // delete data.internal_id; // if exists
    
    // 3. Filter failed APIs (example: only show successful ones)
    // data.SuccessfulAPIs = data.APIs.filter(api => api.ok === true);
    
    // 4. Add custom stats
    data.Stats = {
      totalAPIs: data.APIs?.length || 0,
      successful: data.APIs?.filter(api => api.ok === true).length || 0,
      failed: data.APIs?.filter(api => api.ok === false).length || 0
    };
    
    // ----- CACHE RESPONSE (optional) -----
    // Vercel edge caching: add cache headers
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    
    // Send modified response
    return res.status(200).json(data);
    
  } catch (error) {
    console.error('[🔥] Proxy error:', error);
    
    // Graceful fallback response
    return res.status(500).json({
      Status: "Error",
      Message: "Proxy service encountered an issue",
      Error: error.message || "Unknown error",
      Timestamp: new Date().toISOString()
    });
  }
}
