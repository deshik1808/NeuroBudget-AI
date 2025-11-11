/**
 * OpenAI API client for generating AI insights
 * Uses GPT-4o-mini model for cost-effective, high-quality responses
 */

// Log the AI provider being used
console.info("[AI Insights] Using OpenAI GPT-4o-mini model");

export async function generateInsights(prompt: string, systemPrompt?: string): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('AI unavailable: Missing OpenAI API key. Please add it in Replit Secrets as VITE_OPENAI_API_KEY.');
  }

  const messages = [
    ...(systemPrompt ? [{ role: "system" as const, content: systemPrompt }] : []),
    { role: "user" as const, content: prompt }
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.8,
      max_tokens: 500,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI provider error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();

  if (!data.choices || data.choices.length === 0) {
    throw new Error('No response from AI provider');
  }

  const text = data.choices[0]?.message?.content;

  if (!text) {
    throw new Error('Invalid response format from AI provider');
  }

  return text;
}
