function MessageBubble({ role, content }) {
  const isUser = role === 'user'

  return (
    <article className={`message-bubble ${isUser ? 'message-user' : 'message-assistant'}`}>
      <p className="message-role">{isUser ? 'You' : 'AI'}</p>
      <p className="message-content">{content}</p>
    </article>
  )
}

export default MessageBubble
