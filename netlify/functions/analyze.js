const MODEL_ID = 'gemini-2.5-flash';

exports.handler = async (event) => {
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 204, headers, body: '' };
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (event.httpMethod === 'GET') {
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ configured: Boolean(apiKey) })
        };
    }

    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    if (!apiKey) {
        return {
            statusCode: 503,
            headers,
            body: JSON.stringify({ error: 'GEMINI_API_KEY is not configured on Netlify.' })
        };
    }

    try {
        const body = JSON.parse(event.body || '{}');
        const payload = body.payload;
        if (!payload) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ error: 'Missing payload' })
            };
        }

        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        return {
            statusCode: response.status,
            headers,
            body: JSON.stringify(data)
        };
    } catch (err) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: err.message || 'Server error' })
        };
    }
};
