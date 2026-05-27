import { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'

function ChatWindow({ messages, loading }) {
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading])

  if (messages.length === 0) {
    return (
      <section className="chat-window chat-empty">
        <p>Start the conversation and ask anything.</p>
      </section>
    )
  }

  return (
    <section className="chat-window" aria-live="polite">
      {messages.map((message, index) => (
        <MessageBubble
          key={`${message.role}-${index}-${message.content.slice(0, 24)}`}
          role={message.role}
          content={message.content}
        />
      ))}
      {loading ? <p className="typing-indicator">AI is thinking...</p> : null}
      <div ref={endRef} />
    </section>
  )
}

export default ChatWindow
