const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const DEFAULT_MODEL = 'llama-3.3-70b-versatile'

export async function sendChatCompletion(messages) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY

  if (!apiKey) {
    throw new Error('Missing VITE_GROQ_API_KEY in .env file')
  }

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages,
      temperature: 0.7,
    }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const apiMessage = data?.error?.message || data?.message
    throw new Error(apiMessage || `Request failed with status ${response.status}`)
  }

  const assistantMessage = data?.choices?.[0]?.message

  if (!assistantMessage || !assistantMessage.content) {
    throw new Error('Groq response did not include assistant content')
  }

  return {
    message: {
      role: assistantMessage.role || 'assistant',
      content: assistantMessage.content,
    },
    usage: {
      promptTokens: Number(data?.usage?.prompt_tokens) || 0,
      completionTokens: Number(data?.usage?.completion_tokens) || 0,
      totalTokens: Number(data?.usage?.total_tokens) || 0,
    },
    model: data?.model || DEFAULT_MODEL,
  }
}
