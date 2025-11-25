import { encode, decode } from '@toon-format/toon';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return new Response('OK', {
        status: 200,
        headers: { 'content-type': 'text/plain' },
      });
    }

    if (request.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Use POST /encode or /decode' }),
        {
          status: 405,
          headers: { 'content-type': 'application/json' },
        },
      );
    }

    let body;
    try {
      body = await request.json();
    } catch (error) {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON body' }),
        {
          status: 400,
          headers: { 'content-type': 'application/json' },
        },
      );
    }

    if (url.pathname === '/encode') {
      try {
        // body.data est l'objet JSON à compresser
        const toon = encode(body.data ?? body);

        return new Response(
          JSON.stringify({ toon }),
          {
            status: 200,
            headers: { 'content-type': 'application/json' },
          },
        );
      } catch (error) {
        return new Response(
          JSON.stringify({ error: error.message || 'Encode error' }),
          {
            status: 500,
            headers: { 'content-type': 'application/json' },
          },
        );
      }
    }

    if (url.pathname === '/decode') {
        try {
            if (typeof body.data !== 'string') {
            return new Response(
                JSON.stringify({ error: 'Expected field "data": string TOON' }),
                { status: 400, headers: { 'content-type': 'application/json' } }
            );
            }
            const json = decode(body.data);
            return new Response(
            JSON.stringify({ json }),
            { status: 200, headers: { 'content-type': 'application/json' } }
            );
        } catch (error) {
            return new Response(
            JSON.stringify({ error: error.message || 'Decode error' }),
            { status: 500, headers: { 'content-type': 'application/json' } }
            );
        }
    }

    return new Response(
      JSON.stringify({ error: 'Invalid path' }),
      {
        status: 404,
        headers: { 'content-type': 'application/json' },
      },
    );
  }
};
