import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  console.log('=== API Route Called ===');
  
  try {

    let requestBody;
    try {
      requestBody = await request.json();
      console.log('Request body from frontend:', requestBody);
    } catch (parseError) {
      console.error('Error parsing JSON:', parseError);
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const { input_text } = requestBody;
    
    if (!input_text) {
      console.error('Missing input_text');
      return NextResponse.json(
        { error: 'input_text is required' },
        { status: 400 }
      );
    }

    console.log('Processing input_text:', input_text);
    

    const fastApiUrl = 'http://127.0.0.1:8000/analyze_stock/';
    
    console.log('Calling FastAPI URL:', fastApiUrl);
    
    const response = await fetch(fastApiUrl, {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        // 'Authorization': 'Bearer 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',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        input_text: input_text
      })
    });

    console.log('FastAPI response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('FastAPI error response:', errorText);
      throw new Error(`FastAPI error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('FastAPI success response:', data);
    
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('API route error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: (error as Error).message 
      },
      { status: 500 }
    );
  }
}