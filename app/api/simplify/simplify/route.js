import { GoogleGenAI } from '@google/genai';

export async function POST(request) {
  try {
    const { topic, isFurther } = await request.json();
    const ai = new GoogleGenAI();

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
    return new Response(JSON.stringify({ error: "API Error" }), { status: 500 });
  }
}