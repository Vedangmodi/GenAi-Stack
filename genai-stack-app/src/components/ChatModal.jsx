import { useState, useEffect } from 'react'
import './ChatModal.css'
import { apiService } from '../services/api'

function ChatModal({ onClose, stack }) {
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [sessionId, setSessionId] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Load chat history if session exists
    if (sessionId) {
      // You can implement chat history loading here
    }
  }, [sessionId])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!inputValue.trim() || isLoading) return

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    // Add thinking message
    const thinkingMessage = {
      id: Date.now() + 1,
      type: 'thinking',
      content: 'Thinking...',
      timestamp: new Date()
    }
    setMessages(prev => [...prev, thinkingMessage])

    try {
      // Send to backend
      const response = await apiService.sendChatMessage(
        inputValue.trim(),
        stack.id,
        sessionId
      )

      if (response.success) {
        // Replace thinking message with actual response
        setMessages(prev => prev.filter(msg => msg.type !== 'thinking'))
        
        const aiMessage = {
          id: Date.now() + 2,
          type: 'assistant',
          content: response.response,
          timestamp: new Date()
        }
        setMessages(prev => [...prev, aiMessage])
        
        // Set session ID for follow-up questions
        if (!sessionId) {
          setSessionId(response.session_id)
        }
      } else {
        throw new Error(response.error || 'Failed to get response')
      }
    } catch (error) {
      // Replace thinking message with error
      setMessages(prev => prev.filter(msg => msg.type !== 'thinking'))
      
      const errorMessage = {
        id: Date.now() + 2,
        type: 'error',
        content: `Error: ${error.message}`,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal chat-modal">
        <div className="chat-header">
          <h2 className="chat-title">Chat with {stack?.name}</h2>
          <button className="btn-icon modal-close" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="chat-content">
          {messages.length === 0 ? (
            <div className="chat-empty">
              <p className="chat-placeholder">Start a conversation with your AI stack</p>
              <p className="chat-subtitle">Ask anything and see your workflow in action!</p>
            </div>
          ) : (
            <div className="chat-messages">
              {messages.map((message) => (
                <div key={message.id} className={`chat-message ${message.type}`}>
                  {message.type === 'user' && (
                    <div className="message-content user-message">
                      <div className="message-avatar user-avatar">
                        <span>U</span>
                      </div>
                      <div className="message-text">
                        {message.content}
                      </div>
                    </div>
                  )}
                  
                  {message.type === 'assistant' && (
                    <div className="message-content assistant-message">
                      <div className="message-avatar assistant-avatar">
                        <span>AI</span>
                      </div>
                      <div className="message-text">
                        {message.content}
                      </div>
                    </div>
                  )}
                  
                  {message.type === 'thinking' && (
                    <div className="message-content thinking-message">
                      <div className="message-avatar assistant-avatar">
                        <span>AI</span>
                      </div>
                      <div className="message-text thinking-text">
                        <span className="thinking-dots">
                          <span></span>
                          <span></span>
                          <span></span>
                        </span>
                        Processing your request...
                      </div>
                    </div>
                  )}
                  
                  {message.type === 'error' && (
                    <div className="message-content error-message">
                      <div className="message-avatar error-avatar">
                        <span>!</span>
                      </div>
                      <div className="message-text error-text">
                        {message.content}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="chat-input-container">
          <form onSubmit={handleSendMessage} className="chat-input-form">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your message..."
              className="chat-input"
              disabled={isLoading}
            />
            <button 
              type="submit" 
              className="chat-send-btn" 
              disabled={!inputValue.trim() || isLoading}
            >
              {isLoading ? '⏳' : '➤'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ChatModal