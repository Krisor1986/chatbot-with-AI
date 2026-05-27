function ChatInput({ input, onInputChange, onSubmit, loading }) {
  return (
    <form className="chat-input-form" onSubmit={onSubmit}>
      <label htmlFor="prompt" className="sr-only">
        Message
      </label>
      <textarea
        id="prompt"
        value={input}
        onChange={(event) => onInputChange(event.target.value)}
        placeholder="Write a message..."
        rows={3}
        disabled={loading}
      />
      <button type="submit" disabled={loading || input.trim().length === 0}>
        {loading ? 'Sending...' : 'Send'}
      </button>
    </form>
  )
}

export default ChatInput
