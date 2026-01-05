// src/components/Proposals/AIAdvisorModal.jsx
import React, { useState, useEffect, useRef } from 'react';

const AIAdvisorModal = ({ isOpen, onClose, context }) => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Initial message based on context
    let initialMessage = '';
    switch(context) {
      case 'budget':
        initialMessage = 'I can help you create a detailed budget breakdown for your event. What type of event are you planning?';
        break;
      case 'documents':
        initialMessage = 'I can suggest the necessary documents for your proposal. Common documents include: permission letters, venue booking confirmations, sponsorship agreements, and safety plans.';
        break;
      case 'club-budget':
        initialMessage = 'For a club budget, consider: meeting expenses, event costs, equipment, marketing materials, and administrative costs. What activities does your club plan?';
        break;
      default:
        initialMessage = 'Hello! I\'m your AI advisor. I can help you with budget planning, document requirements, proposal improvements, and best practices. What would you like help with?';
    }

    setMessages([
      {
        id: 1,
        type: 'bot',
        content: initialMessage,
        timestamp: new Date()
      }
    ]);
  }, [context]);

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const generateAIResponse = (userMessage) => {
    const message = userMessage.toLowerCase();
    
    if (message.includes('budget') || message.includes('cost')) {
      return 'For a typical campus event, consider these budget items:<br>• Venue rental: $500-1000<br>• Catering: $15-25 per person<br>• Audio/Visual equipment: $200-500<br>• Marketing materials: $100-300<br>• Decorations: $100-200<br>• Contingency (10%): Calculate based on total';
    } else if (message.includes('document') || message.includes('paper')) {
      return 'Essential documents for your proposal:<br>1. Event/Club proposal form<br>2. Venue booking confirmation<br>3. Budget breakdown<br>4. Risk assessment<br>5. Insurance certificate (if required)<br>6. Sponsorship letters<br>7. Marketing plan';
    } else if (message.includes('venue') || message.includes('location')) {
      return 'When selecting a venue, consider:<br>• Capacity requirements<br>• Accessibility<br>• Audio/visual capabilities<br>• Parking availability<br>• Backup indoor option for outdoor events<br>• Proximity to campus facilities';
    } else if (message.includes('marketing') || message.includes('promote')) {
      return 'Effective event marketing strategies:<br>• Social media campaigns (2-3 weeks before)<br>• Email newsletters<br>• Campus posters and flyers<br>• Collaboration with other clubs<br>• Student ambassadors<br>• Early bird registration incentives';
    } else if (message.includes('club') && message.includes('budget')) {
      return 'For a student club, typical annual budget items:<br>• Event expenses (food, materials): $500-1000<br>• Club merchandise: $300-500<br>• Marketing and promotion: $200-400<br>• Guest speaker honorariums: $200-500<br>• Equipment and supplies: $300-600<br>• Administrative costs: $100-200';
    } else {
      return 'I can help you with budget planning, document requirements, venue selection, marketing strategies, and general event planning advice. What specific aspect would you like to discuss?';
    }
  };

  const handleSendMessage = () => {
    const message = inputText.trim();
    if (!message) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = {
        id: messages.length + 2,
        type: 'bot',
        content: generateAIResponse(message),
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 9998,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '600px',
        maxHeight: '80vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <i className="fas fa-robot" style={{ color: 'var(--primary-color)' }}></i>
            AI Advisor
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: 'var(--text-secondary)'
            }}
          >
            &times;
          </button>
        </div>

        {/* Messages Container */}
        <div style={{
          flex: 1,
          padding: '1.5rem',
          overflowY: 'auto',
          backgroundColor: 'var(--light-bg)'
        }}>
          {messages.map(message => (
            <div
              key={message.id}
              style={{
                display: 'flex',
                marginBottom: '1rem',
                flexDirection: message.type === 'user' ? 'row-reverse' : 'row'
              }}
            >
              {/* Bot Avatar */}
              {message.type === 'bot' && (
                <div style={{
                  width: '2.5rem',
                  height: '2.5rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '0.75rem',
                  flexShrink: 0
                }}>
                  <i className="fas fa-robot" style={{ color: 'white' }}></i>
                </div>
              )}

              {/* User Avatar */}
              {message.type === 'user' && (
                <div style={{
                  width: '2.5rem',
                  height: '2.5rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--secondary-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginLeft: '0.75rem',
                  flexShrink: 0
                }}>
                  <i className="fas fa-user" style={{ color: 'white' }}></i>
                </div>
              )}

              {/* Message Content */}
              <div style={{
                maxWidth: '70%',
                padding: '0.75rem 1rem',
                borderRadius: message.type === 'user' 
                  ? '12px 12px 0 12px' 
                  : '12px 12px 12px 0',
                backgroundColor: message.type === 'user' 
                  ? 'var(--primary-color)' 
                  : 'white',
                color: message.type === 'user' ? 'white' : 'var(--text-primary)',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}>
                <div 
                  dangerouslySetInnerHTML={{ __html: message.content }}
                  style={{ lineHeight: '1.5' }}
                />
                <div style={{
                  fontSize: '0.75rem',
                  opacity: 0.7,
                  marginTop: '0.5rem',
                  textAlign: 'right'
                }}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div style={{
              display: 'flex',
              marginBottom: '1rem'
            }}>
              <div style={{
                width: '2.5rem',
                height: '2.5rem',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '0.75rem',
                flexShrink: 0
              }}>
                <i className="fas fa-robot" style={{ color: 'white' }}></i>
              </div>
              <div style={{
                padding: '0.75rem 1rem',
                borderRadius: '12px 12px 12px 0',
                backgroundColor: 'white',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}>
                <div className="typing-indicator" style={{ display: 'flex', gap: '0.25rem' }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--text-secondary)',
                    animation: 'typing 1s infinite'
                  }}></div>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--text-secondary)',
                    animation: 'typing 1s infinite 0.2s'
                  }}></div>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--text-secondary)',
                    animation: 'typing 1s infinite 0.4s'
                  }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid var(--border-color)',
          backgroundColor: 'white'
        }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything..."
              style={{
                flex: 1,
                padding: '0.75rem 1rem',
                border: '2px solid var(--border-color)',
                borderRadius: '8px',
                fontSize: '1rem'
              }}
              disabled={isTyping}
            />
            <button
              onClick={handleSendMessage}
              disabled={isTyping || !inputText.trim()}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: 'var(--primary-color)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: isTyping ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                opacity: isTyping || !inputText.trim() ? 0.5 : 1
              }}
            >
              <i className="fas fa-paper-plane"></i>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAdvisorModal;