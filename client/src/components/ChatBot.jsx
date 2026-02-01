import { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../services/api';

function SuggestionsList({ suggestions, onAdd }) {
  const [isOpen, setIsOpen] = useState(true);
  const [selected, setSelected] = useState(new Set(suggestions));

  const toggleSelect = (name) => {
    const newSelected = new Set(selected);
    if (newSelected.has(name)) {
      newSelected.delete(name);
    } else {
      newSelected.add(name);
    }
    setSelected(newSelected);
  };

  const handleAddSelected = () => {
    if (selected.size > 0) {
      onAdd(Array.from(selected));
    }
  };

  return (
    <div className="suggestions-dropdown">
      <button
        className="suggestions-toggle"
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
        {suggestions.length} Suggested Businesses
      </button>

      {isOpen && (
        <div className="suggestions-list">
          {suggestions.map((name, i) => (
            <label key={i} className="suggestion-item">
              <input
                type="checkbox"
                checked={selected.has(name)}
                onChange={() => toggleSelect(name)}
              />
              <span>{name}</span>
            </label>
          ))}
          <button
            className="add-selected-button"
            onClick={handleAddSelected}
            disabled={selected.size === 0}
          >
            + Add {selected.size} Selected
          </button>
        </div>
      )}
    </div>
  );
}

function ChatBot({ businesses, onFilter, onAddBusinesses }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi! I can help you find businesses, analyze your tracker, and filter results. Try asking me to find restaurants in your area or compare businesses by revenue.'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const container = messagesEndRef.current?.parentElement;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await sendChatMessage(userMessage, businesses);

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response.message, suggestions: response.suggestions }
      ]);

      if (response.filter && onFilter) {
        onFilter(response.filter);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSuggestions = (suggestions) => {
    if (onAddBusinesses && suggestions) {
      onAddBusinesses(suggestions);
    }
  };

  return (
    <div className="chatbot">
      <div className="chatbot-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        AI Assistant
      </div>
      <div className="chatbot-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.role}`}>
            <div className="chat-message-content">{msg.content}</div>
            {msg.suggestions && msg.suggestions.length > 0 && (
              <SuggestionsList
                suggestions={msg.suggestions}
                onAdd={handleAddSuggestions}
              />
            )}
          </div>
        ))}
        {isLoading && (
          <div className="chat-message assistant">
            <div className="chat-typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form className="chatbot-input-container" onSubmit={handleSubmit}>
        <input
          type="text"
          className="chatbot-input"
          placeholder="Ask about businesses..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
        />
        <button type="submit" className="chatbot-send" disabled={isLoading || !input.trim()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>
    </div>
  );
}

export default ChatBot;
