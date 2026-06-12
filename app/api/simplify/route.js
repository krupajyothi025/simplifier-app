import { GoogleGenAI } from '@google/genai';

export async function POST(request) {
  try {
    const { topic, isFurther } = await request.json();
    
    // 1. Double check the key exists
    if (!process.env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ 
        error: "Your GEMINI_API_KEY is missing from .env.local!" 
      }), { status: 400 });
    }

    // 2. FIXED: We explicitly pass the apiKey object so Google doesn't look for a 'project'
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    let systemInstruction = "You are an educational simplifier that breaks down complex topics into relatable analogies.";
    let userPrompt = `Explain the following concept: [${topic}]. Assume I am a 5-year-old. Do not use industry jargon. Use exactly one everyday analogy involving toys, food, or animals.`;

    if (isFurther) {
      userPrompt += "\n\nCRITICAL: The user did not understand. Break it down even further with an even simpler analogy and shorter sentences.";
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: { systemInstruction, temperature: 0.7 }
    });

    return new Response(JSON.stringify({ text: response.text }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error("REAL GOOGLE ERROR:", error);
    return new Response(JSON.stringify({ error: error.message || "Google API Error" }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}