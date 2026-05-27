import { useEffect, useState } from 'react'
import ChatInput from './components/ChatInput'
import ChatWindow from './components/ChatWindow'
import MetricsPanel from './components/MetricsPanel'
import { sendChatCompletion } from './services/groqService'


const STORAGE_MESSAGES_KEY = 'groq-chat-messages'
const STORAGE_STATS_KEY = 'groq-chat-stats'

// Utilidad para verificar disponibilidad de localStorage
function isLocalStorageAvailable() {
  try {
    const testKey = '__test__'
    window.localStorage.setItem(testKey, '1')
    window.localStorage.removeItem(testKey)
    return true
  } catch (e) {
    console.error(e)
    return false
  }
}


const emptyStats = {
  promptTokens: 0,
  completionTokens: 0,
  totalTokens: 0,
  model: '',
}



function getInitialMessages() {
  if (!isLocalStorageAvailable()) return { value: [], error: null }
  try {
    const rawMessages = localStorage.getItem(STORAGE_MESSAGES_KEY)
    if (!rawMessages) return { value: [], error: null }
    const parsedMessages = JSON.parse(rawMessages)
    if (Array.isArray(parsedMessages)) {
      return { value: parsedMessages, error: null }
    }
  } catch (e) {
    console.error(e)
    return { value: [], error: 'No se pudieron recuperar los mensajes previos (datos corruptos)' }
  }
  return { value: [], error: null }
}


function getInitialStats() {
  if (!isLocalStorageAvailable()) return { value: emptyStats, error: null }
  try {
    const rawStats = localStorage.getItem(STORAGE_STATS_KEY)
    if (!rawStats) return { value: emptyStats, error: null }
    const parsedStats = JSON.parse(rawStats)
    if (parsedStats && typeof parsedStats === 'object') {
      return { value: { ...emptyStats, ...parsedStats }, error: null }
    }
  } catch (e) {
    console.error(e)
    return { value: emptyStats, error: 'No se pudieron recuperar las métricas previas (datos corruptos)' }
  }
  return { value: emptyStats, error: null }
}

function App() {
  // Inicialización robusta sin estado de error
  const initialMessages = getInitialMessages()
  const initialStats = getInitialStats()
  const [messages, setMessages] = useState(initialMessages.value)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState(initialStats.value)

  // Registrar errores de inicialización en la consola
  useEffect(() => {
    if (initialMessages.error) {
      console.error('Error al recuperar mensajes:', initialMessages.error)
    }
    if (initialStats.error) {
      console.error('Error al recuperar estadísticas:', initialStats.error)
    }
  }, [])

  // Sincronizar mensajes y stats hacia localStorage cuando cambian
  useEffect(() => {
    if (!isLocalStorageAvailable()) return
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages))
    } catch (e) {
      console.error('No se pudieron guardar los mensajes (almacenamiento lleno o bloqueado):', e)
    }
  }, [messages])

  useEffect(() => {
    if (!isLocalStorageAvailable()) return
    try {
      localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(stats))
    } catch (e) {
      console.error('No se pudieron guardar las métricas (almacenamiento lleno o bloqueado):', e)
    }
  }, [stats])

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmedInput = input.trim()

    if (!trimmedInput || loading) {
      return
    }

    const updatedMessages = [...messages, { role: 'user', content: trimmedInput }]

    setMessages(updatedMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await sendChatCompletion(updatedMessages)

      setMessages((current) => [...current, response.message])
      setStats((current) => ({
        promptTokens: current.promptTokens + response.usage.promptTokens,
        completionTokens: current.completionTokens + response.usage.completionTokens,
        totalTokens: current.totalTokens + response.usage.totalTokens,
        model: response.model || current.model,
      }))
    } catch (caughtError) {
      console.error('Error al enviar el mensaje:', caughtError)
    } finally {
      setLoading(false)
    }
  }

  function handleClearConversation() {
    setMessages([])
    setStats(emptyStats)
    if (isLocalStorageAvailable()) {
      try {
        localStorage.removeItem(STORAGE_MESSAGES_KEY)
        localStorage.removeItem(STORAGE_STATS_KEY)
      } catch (e) {
        console.error('Error al limpiar la conversación:', e)
      }
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <p className="eyebrow">Habla con la Maquina</p>
        <h1>Groq Chat Lab</h1>
        <p className="subtitle">
          React + Vite interface connected to Llama 3 on Groq with real token usage.
        </p>
      </header>

      <section className="app-grid">
        <MetricsPanel stats={stats} />

        <section className="chat-panel">
          <ChatWindow messages={messages} loading={loading} />
          <ChatInput
            input={input}
            onInputChange={setInput}
            onSubmit={handleSubmit}
            loading={loading}
          />
          <button type="button" className="clear-button" onClick={handleClearConversation}>
            Clear conversation
          </button>
        </section>
      </section>
    </main>
  )
}

export default App
