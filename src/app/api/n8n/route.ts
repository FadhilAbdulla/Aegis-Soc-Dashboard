import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const endpoint = searchParams.get("endpoint"); // e.g. "workflows" or "executions"
  const limit = searchParams.get("limit") || "10";
  
  if (!endpoint) {
    return NextResponse.json({ error: "Missing endpoint parameter" }, { status: 400 });
  }

  // Get credentials from request headers or environment variables
  const n8nUrl = request.headers.get("x-n8n-url") || process.env.N8N_API_URL;
  const n8nApiKey = request.headers.get("x-n8n-api-key") || process.env.N8N_API_KEY;

  if (!n8nUrl || !n8nApiKey) {
    return NextResponse.json({ 
      demoMode: true, 
      message: "No connection configuration. Running in standalone Demo Mode." 
    });
  }

  try {
    const cleanUrl = n8nUrl.endsWith('/') ? n8nUrl.slice(0, -1) : n8nUrl;
    // Map of endpoints to actual n8n endpoints
    // n8n api: /workflows, /executions
    const url = `${cleanUrl}/api/v1/${endpoint}?limit=${limit}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-N8N-API-KEY": n8nApiKey,
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: `n8n API responded with ${response.status}: ${errorText}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ demoMode: false, data });
  } catch (error: any) {
    return NextResponse.json({ error: `Failed to fetch from n8n: ${error.message}` }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const endpoint = searchParams.get("endpoint"); // e.g. "workflows/id/run" or "workflows/id/trigger"
  
  if (!endpoint) {
    return NextResponse.json({ error: "Missing endpoint parameter" }, { status: 400 });
  }

  const n8nUrl = request.headers.get("x-n8n-url") || process.env.N8N_API_URL;
  const n8nApiKey = request.headers.get("x-n8n-api-key") || process.env.N8N_API_KEY;

  if (!n8nUrl || !n8nApiKey) {
    return NextResponse.json({ 
      demoMode: true, 
      message: "No connection configuration. Cannot perform live trigger. Running in Demo Mode." 
    }, { status: 200 });
  }

  try {
    const cleanUrl = n8nUrl.endsWith('/') ? n8nUrl.slice(0, -1) : n8nUrl;
    const body = await request.json().catch(() => ({}));
    
    // In n8n, you trigger workflows either via their webhook node endpoint directly, 
    // or by running a workflow in active state.
    // If running via the API, the url is: /api/v1/workflows/:id/run
    const url = `${cleanUrl}/api/v1/${endpoint}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "X-N8N-API-KEY": n8nApiKey,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: `n8n API responded with ${response.status}: ${errorText}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ demoMode: false, data });
  } catch (error: any) {
    return NextResponse.json({ error: `Failed to post to n8n: ${error.message}` }, { status: 500 });
  }
}
