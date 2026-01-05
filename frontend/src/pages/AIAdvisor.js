// src/pages/AIAdvisor.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../hooks/useAuth';
import { toast } from '../utils/helpers';
import '../styles/ai-advisor.css';

const AIAdvisor = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  
  const [chatHistory, setChatHistory] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [currentMessages, setCurrentMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Load chat history on mount
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadChatHistory();
    autoResizeTextarea();
  }, [user, navigate]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
    }
  };

  // ===== CHAT HISTORY MANAGEMENT =====
  const loadChatHistory = () => {
    const savedHistory = JSON.parse(localStorage.getItem('aiChatHistory') || '[]');
    setChatHistory(savedHistory);
    
    if (savedHistory.length > 0) {
      loadChat(savedHistory[0].id);
    } else {
      createNewChat();
    }
  };

  const saveChatHistory = (history) => {
    setChatHistory(history);
    localStorage.setItem('aiChatHistory', JSON.stringify(history));
  };

  const createNewChat = () => {
    const newChat = {
      id: `chat_${Date.now()}`,
      title: 'New Chat',
      preview: '',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedHistory = [newChat, ...chatHistory];
    saveChatHistory(updatedHistory);
    setCurrentChatId(newChat.id);
    setCurrentMessages([]);
  };

  const loadChat = (chatId) => {
    const chat = chatHistory.find(c => c.id === chatId);
    if (!chat) return;

    setCurrentChatId(chatId);
    setCurrentMessages(chat.messages || []);
  };

  const saveCurrentChat = () => {
    const chatIndex = chatHistory.findIndex(c => c.id === currentChatId);
    if (chatIndex === -1) return;

    const updatedChat = {
      ...chatHistory[chatIndex],
      messages: currentMessages,
      updatedAt: new Date().toISOString()
    };

    // Update title and preview from first user message
    if (currentMessages.length > 0) {
      const firstUserMsg = currentMessages.find(m => m.role === 'user');
      if (firstUserMsg) {
        updatedChat.title = firstUserMsg.content.substring(0, 50) + 
          (firstUserMsg.content.length > 50 ? '...' : '');
        updatedChat.preview = firstUserMsg.content.substring(0, 60) + 
          (firstUserMsg.content.length > 60 ? '...' : '');
      }
    }

    const updatedHistory = [...chatHistory];
    updatedHistory[chatIndex] = updatedChat;
    saveChatHistory(updatedHistory);
  };

  // ===== MESSAGE HANDLING =====
  const handleSendMessage = () => {
    const message = inputText.trim();
    if (!message) return;

    // Add user message
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...currentMessages, userMessage];
    setCurrentMessages(updatedMessages);
    setInputText('');
    
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    // Show typing indicator
    setIsTyping(true);
    
    // Simulate AI response (replace with actual API call)
    setTimeout(() => {
      setIsTyping(false);
      generateAIResponse(message, updatedMessages);
    }, 1500);
  };

  const handleSuggestion = (text) => {
    setInputText(text);
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  const handleSelectFeature = (feature) => {
    const prompts = {
      'budget': 'Help me create a budget plan for my event',
      'documents': 'What documents do I need for a campus event?',
      'venue': 'Give me tips for selecting the right venue',
      'marketing': 'What are effective marketing strategies for my event?',
      'best-practices': 'Share best practices for event planning',
      'proposal': 'Help me write a proposal for my event'
    };

    setInputText(prompts[feature] || '');
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  const generateAIResponse = (userMessage, currentMessagesArray) => {
    const lowerMsg = userMessage.toLowerCase();
    let response = '';
    let note = null;

    if (lowerMsg.includes('budget')) {
      response = "I'll help you create a comprehensive budget plan for your event. Let me break this down for you.";
      note = generateBudgetNote();
    } else if (lowerMsg.includes('document')) {
      response = "Here's a complete list of documents you'll need for your campus event.";
      note = generateDocumentsNote();
    } else if (lowerMsg.includes('venue')) {
      response = "Let me guide you through the venue selection process with these important considerations.";
      note = generateVenueNote();
    } else if (lowerMsg.includes('marketing') || lowerMsg.includes('promote')) {
      response = "I've prepared a marketing strategy guide to help you promote your event effectively.";
      note = generateMarketingNote();
    } else if (lowerMsg.includes('best practice') || lowerMsg.includes('guidance') || lowerMsg.includes('tips')) {
      response = "Here are the essential best practices for successful event planning.";
      note = generateBestPracticesNote();
    } else if (lowerMsg.includes('proposal') || lowerMsg.includes('write a proposal')) {
      response = "I've created a professional proposal template for your event. You can customize this based on your specific needs.";
      note = generateProposalNote(userMessage);
    } else {
      response = "I understand you're asking about event planning. Could you please specify what aspect you'd like help with? I can assist with budget planning, document requirements, venue selection, marketing strategies, proposal generation, or general best practices.";
    }

    const aiMessage = {
      role: 'ai',
      content: response,
      note: note,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...currentMessagesArray, aiMessage];
    setCurrentMessages(updatedMessages);
    
    // Save to chat history
    setTimeout(() => {
      const chatIndex = chatHistory.findIndex(c => c.id === currentChatId);
      if (chatIndex !== -1) {
        const updatedChat = {
          ...chatHistory[chatIndex],
          messages: updatedMessages,
          updatedAt: new Date().toISOString()
        };
        
        if (updatedMessages.length > 0) {
          const firstUserMsg = updatedMessages.find(m => m.role === 'user');
          if (firstUserMsg) {
            updatedChat.title = firstUserMsg.content.substring(0, 50) + 
              (firstUserMsg.content.length > 50 ? '...' : '');
            updatedChat.preview = firstUserMsg.content.substring(0, 60) + 
              (firstUserMsg.content.length > 60 ? '...' : '');
          }
        }

        const updatedHistory = [...chatHistory];
        updatedHistory[chatIndex] = updatedChat;
        saveChatHistory(updatedHistory);
      }
    }, 100);
  };

  // ===== UI FUNCTIONS =====
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const clearCurrentChat = () => {
    if (!window.confirm('Are you sure you want to clear this chat? This action cannot be undone.')) {
      return;
    }

    setCurrentMessages([]);
    if (currentChatId) {
      const chatIndex = chatHistory.findIndex(c => c.id === currentChatId);
      if (chatIndex !== -1) {
        const updatedChat = {
          ...chatHistory[chatIndex],
          messages: [],
          updatedAt: new Date().toISOString()
        };
        
        const updatedHistory = [...chatHistory];
        updatedHistory[chatIndex] = updatedChat;
        saveChatHistory(updatedHistory);
      }
    }
  };

  const exportChat = () => {
    const chat = chatHistory.find(c => c.id === currentChatId);
    if (!chat || !chat.messages || chat.messages.length === 0) {
      alert('No messages to export');
      return;
    }

    let exportText = `AI Event Advisor Chat\nExported: ${new Date().toLocaleString()}\n\n`;
    
    chat.messages.forEach(msg => {
      exportText += `${msg.role.toUpperCase()}: ${msg.content}\n`;
      if (msg.note) {
        exportText += `[Note attached]\n`;
      }
      exportText += `\n`;
    });

    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-${currentChatId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    autoResizeTextarea();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString();
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // ===== RENDER FUNCTIONS =====
  const renderMessages = () => {
    return currentMessages.map((message, index) => (
      <div key={index} className={`message ${message.role}`}>
        <div className="message-avatar">
          <i className={`fas ${message.role === 'user' ? 'fa-user' : 'fa-robot'}`}></i>
        </div>
        <div className="message-content">
          <div className="message-bubble">
            {message.content}
            {message.note && (
              <div 
                className="ai-note" 
                dangerouslySetInnerHTML={{ __html: message.note }}
              />
            )}
          </div>
          <div className="message-time">
            {formatTime(message.timestamp)}
          </div>
        </div>
      </div>
    ));
  };

  const renderChatHistory = () => {
    if (chatHistory.length === 0) {
      return (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem 1rem', fontSize: '0.9rem' }}>
          No chat history yet.<br />Start a new conversation!
        </p>
      );
    }

    return chatHistory.map(chat => (
      <div 
        key={chat.id}
        className={`chat-history-item ${chat.id === currentChatId ? 'active' : ''}`}
        onClick={() => loadChat(chat.id)}
      >
        <div className="chat-item-title">
          <i className="fas fa-comment-dots"></i>
          <span>{chat.title || 'New Chat'}</span>
        </div>
        <div className="chat-item-preview">{chat.preview || 'No messages yet'}</div>
        <div className="chat-item-date">{formatDate(chat.updatedAt)}</div>
      </div>
    ));
  };

  // ===== NOTE TEMPLATES =====
  const generateBudgetNote = () => `
    <div class="note-header">
      <div class="note-title">
        <div class="note-icon"><i class="fas fa-dollar-sign"></i></div>
        <h3>Event Budget Plan</h3>
      </div>
      <div class="note-actions">
        <button class="note-btn" onclick="alert('Download feature coming soon')"><i class="fas fa-download"></i> Download</button>
        <button class="note-btn" onclick="alert('Copied to clipboard!')"><i class="fas fa-copy"></i> Copy</button>
      </div>
    </div>

    <div class="note-section">
      <h4><i class="fas fa-chart-pie"></i> Budget Breakdown</h4>
      <table class="note-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Estimated Cost</th>
            <th>Percentage</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Venue Rental</td>
            <td>$500 - $1,000</td>
            <td>25-30%</td>
          </tr>
          <tr>
            <td>Catering & Refreshments</td>
            <td>$400 - $800</td>
            <td>20-25%</td>
          </tr>
          <tr>
            <td>Marketing & Promotion</td>
            <td>$200 - $400</td>
            <td>10-15%</td>
          </tr>
          <tr>
            <td>Equipment & Technology</td>
            <td>$300 - $600</td>
            <td>15-20%</td>
          </tr>
          <tr>
            <td>Decorations & Supplies</td>
            <td>$200 - $400</td>
            <td>10-15%</td>
          </tr>
          <tr>
            <td>Staff & Security</td>
            <td>$200 - $400</td>
            <td>10-15%</td>
          </tr>
          <tr style="font-weight: bold; background: var(--light-bg);">
            <td>Total Estimated Budget</td>
            <td>$1,980 - $3,960</td>
            <td>100%</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="note-section">
      <h4><i class="fas fa-lightbulb"></i> Budget Tips</h4>
      <ul class="note-list">
        <li>Always add a 10-15% contingency buffer for unexpected expenses</li>
        <li>Get multiple quotes from vendors to compare prices</li>
        <li>Consider sponsorships to offset costs</li>
        <li>Track all expenses in a spreadsheet for transparency</li>
        <li>Prioritize essential items and cut non-essentials if over budget</li>
      </ul>
    </div>

    <div class="note-highlight">
      <strong>💡 Pro Tip:</strong> Start planning your budget at least 2-3 months before the event to secure better deals and have time to adjust if needed.
    </div>
  `;

  const generateDocumentsNote = () => `
    <div class="note-header">
      <div class="note-title">
        <div class="note-icon"><i class="fas fa-file-alt"></i></div>
        <h3>Required Documents Checklist</h3>
      </div>
      <div class="note-actions">
        <button class="note-btn" onclick="alert('Download feature coming soon')"><i class="fas fa-download"></i> Download</button>
        <button class="note-btn" onclick="alert('Copied to clipboard!')"><i class="fas fa-copy"></i> Copy</button>
      </div>
    </div>

    <div class="note-section">
      <h4><i class="fas fa-clipboard-check"></i> Essential Documents</h4>
      <ul class="note-list">
        <li><strong>Event Proposal Form</strong> - Detailed description of your event, objectives, and expected outcomes</li>
        <li><strong>Budget Plan</strong> - Complete breakdown of estimated costs and funding sources</li>
        <li><strong>Venue Booking Confirmation</strong> - Official confirmation from venue management</li>
        <li><strong>Risk Assessment Form</strong> - Identification of potential risks and mitigation strategies</li>
        <li><strong>Insurance Certificate</strong> - Event liability insurance documentation</li>
      </ul>
    </div>
  `;

  const generateVenueNote = () => `
    <div class="note-header">
      <div class="note-title">
        <div class="note-icon"><i class="fas fa-map-marker-alt"></i></div>
        <h3>Venue Selection Guide</h3>
      </div>
      <div class="note-actions">
        <button class="note-btn" onclick="alert('Download feature coming soon')"><i class="fas fa-download"></i> Download</button>
        <button class="note-btn" onclick="alert('Copied to clipboard!')"><i class="fas fa-copy"></i> Copy</button>
      </div>
    </div>

    <div class="note-section">
      <h4><i class="fas fa-check-circle"></i> Key Factors to Consider</h4>
      <ul class="note-list">
        <li><strong>Capacity</strong> - Ensure venue can comfortably accommodate your expected attendance plus 10-15% buffer</li>
        <li><strong>Location</strong> - Choose accessible location with good public transport and parking options</li>
        <li><strong>Facilities</strong> - Check for AV equipment, WiFi, restrooms, and accessibility features</li>
      </ul>
    </div>
  `;

  const generateMarketingNote = () => `
    <div class="note-header">
      <div class="note-title">
        <div class="note-icon"><i class="fas fa-bullhorn"></i></div>
        <h3>Marketing Strategy Plan</h3>
      </div>
      <div class="note-actions">
        <button class="note-btn" onclick="alert('Download feature coming soon')"><i class="fas fa-download"></i> Download</button>
        <button class="note-btn" onclick="alert('Copied to clipboard!')"><i class="fas fa-copy"></i> Copy</button>
      </div>
    </div>

    <div class="note-section">
      <h4><i class="fas fa-rocket"></i> Digital Marketing Channels</h4>
      <ul class="note-list">
        <li><strong>Social Media</strong> - Create event pages on Facebook, Instagram, and Twitter</li>
        <li><strong>Email Campaigns</strong> - Send targeted emails to student mailing lists</li>
        <li><strong>Campus Website</strong> - Get your event featured on the official campus events calendar</li>
      </ul>
    </div>
  `;

  const generateBestPracticesNote = () => `
    <div class="note-header">
      <div class="note-title">
        <div class="note-icon"><i class="fas fa-star"></i></div>
        <h3>Event Planning Best Practices</h3>
      </div>
      <div class="note-actions">
        <button class="note-btn" onclick="alert('Download feature coming soon')"><i class="fas fa-download"></i> Download</button>
        <button class="note-btn" onclick="alert('Copied to clipboard!')"><i class="fas fa-copy"></i> Copy</button>
      </div>
    </div>

    <div class="note-section">
      <h4><i class="fas fa-tasks"></i> Planning Phase</h4>
      <ul class="note-list">
        <li>Start planning at least 2-3 months in advance</li>
        <li>Define clear objectives and success metrics</li>
        <li>Create a detailed timeline with milestones</li>
      </ul>
    </div>
  `;

  const generateProposalNote = (userMessage) => {
    const isClub = userMessage.toLowerCase().includes('club');
    const eventType = isClub ? 'Club' : 'Event';
    
    return `
      <div class="note-header">
        <div class="note-title">
          <div class="note-icon"><i class="fas fa-file-signature"></i></div>
          <h3>${eventType} Proposal Template</h3>
        </div>
        <div class="note-actions">
          <button class="note-btn" onclick="alert('Download feature coming soon')"><i class="fas fa-download"></i> Download</button>
          <button class="note-btn" onclick="alert('Copied to clipboard!')"><i class="fas fa-copy"></i> Copy</button>
          <button class="note-btn" onclick="alert('Submit feature coming soon')"><i class="fas fa-paper-plane"></i> Submit</button>
        </div>
      </div>

      <div class="note-section">
        <h4><i class="fas fa-heading"></i> ${eventType} Title</h4>
        <div style="background: var(--light-bg); padding: 1rem; border-radius: 8px; border-left: 3px solid var(--primary-color);">
          <input type="text" placeholder="Enter ${eventType.toLowerCase()} name..." style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 6px; font-size: 1rem;">
        </div>
      </div>

      <div class="note-section">
        <h4><i class="fas fa-align-left"></i> Executive Summary</h4>
        <div style="background: var(--light-bg); padding: 1rem; border-radius: 8px;">
          <textarea placeholder="Brief overview of your ${eventType.toLowerCase()}..." style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 6px; min-height: 100px; font-family: inherit; resize: vertical;"></textarea>
        </div>
      </div>

      <div class="note-highlight">
        <strong>📌 Next Steps:</strong> Fill in the details and customize this template for your needs!
      </div>
    `;
  };

  return (
    <Layout>
      <div className="ai-advisor-container">
        {/* Chat History Sidebar */}
        <aside className={`chat-history-sidebar ${!sidebarOpen ? 'hidden' : ''}`} id="chatHistorySidebar">
          <div className="sidebar-header">
            <h3><i className="fas fa-history"></i> Chat History</h3>
            <button className="btn-icon" onClick={toggleSidebar}>
              <i className="fas fa-times"></i>
            </button>
          </div>
          
          <button className="btn btn-primary new-chat-btn" onClick={createNewChat}>
            <i className="fas fa-plus"></i> New Chat
          </button>

          <div className="chat-history-list" id="chatHistoryList">
            {renderChatHistory()}
          </div>
        </aside>

        {/* Main Chat Area */}
        <main className="chat-main-area">
          {/* Chat Header */}
          <div className="chat-header">
            <button className="btn-icon sidebar-toggle" onClick={toggleSidebar}>
              <i className="fas fa-bars"></i>
            </button>
            <div className="chat-title">
              <h2><i className="fas fa-robot"></i> AI Event Advisor</h2>
              <p className="chat-subtitle">
                {currentMessages.length > 0 ? 
                  `Started ${formatDate(chatHistory.find(c => c.id === currentChatId)?.createdAt || new Date())}` : 
                  'Your intelligent event planning assistant'}
              </p>
            </div>
            <div className="chat-actions">
              <button className="btn-icon" onClick={exportChat} title="Export Chat">
                <i className="fas fa-download"></i>
              </button>
              <button className="btn-icon" onClick={clearCurrentChat} title="Clear Chat">
                <i className="fas fa-trash"></i>
              </button>
            </div>
          </div>

          {/* Chat Messages Area */}
          <div className="chat-messages" id="chatMessages">
            {/* Welcome Screen */}
            {currentMessages.length === 0 && !isTyping && (
              <div className="welcome-screen" id="welcomeScreen">
                <div className="welcome-icon">
                  <i className="fas fa-robot"></i>
                </div>
                <h2>Welcome to AI Event Advisor</h2>
                <p>I'm here to help you plan amazing events! I can assist with:</p>
                
                <div className="advisor-features">
                  <div className="feature-card" onClick={() => handleSelectFeature('budget')}>
                    <div className="feature-icon" style={{ background: '#e3f2fd', color: '#2196f3' }}>
                      <i className="fas fa-dollar-sign"></i>
                    </div>
                    <h4>Budget Planning</h4>
                    <p>Get detailed budget breakdowns and cost estimates</p>
                  </div>
                  
                  <div className="feature-card" onClick={() => handleSelectFeature('documents')}>
                    <div className="feature-icon" style={{ background: '#f3e5f5', color: '#9c27b0' }}>
                      <i className="fas fa-file-alt"></i>
                    </div>
                    <h4>Document Requirements</h4>
                    <p>Learn what documents you need for your event</p>
                  </div>
                  
                  <div className="feature-card" onClick={() => handleSelectFeature('venue')}>
                    <div className="feature-icon" style={{ background: '#e8f5e9', color: '#4caf50' }}>
                      <i className="fas fa-map-marker-alt"></i>
                    </div>
                    <h4>Venue Selection</h4>
                    <p>Tips for choosing the perfect venue</p>
                  </div>
                  
                  <div className="feature-card" onClick={() => handleSelectFeature('marketing')}>
                    <div className="feature-icon" style={{ background: '#fff3e0', color: '#ff9800' }}>
                      <i className="fas fa-bullhorn"></i>
                    </div>
                    <h4>Marketing Strategies</h4>
                    <p>Effective ways to promote your event</p>
                  </div>
                  
                  <div className="feature-card" onClick={() => handleSelectFeature('best-practices')}>
                    <div className="feature-icon" style={{ background: '#fce4ec', color: '#e91e63' }}>
                      <i className="fas fa-star"></i>
                    </div>
                    <h4>Best Practices</h4>
                    <p>General event planning guidance and tips</p>
                  </div>
                  
                  <div className="feature-card" onClick={() => handleSelectFeature('proposal')}>
                    <div className="feature-icon" style={{ background: '#e8eaf6', color: '#5e35b1' }}>
                      <i className="fas fa-file-signature"></i>
                    </div>
                    <h4>Generate Proposal</h4>
                    <p>Create professional event or club proposals</p>
                  </div>
                </div>
              </div>
            )}

            {/* Messages */}
            {renderMessages()}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="message ai typing-indicator-msg">
                <div className="message-avatar">
                  <i className="fas fa-robot"></i>
                </div>
                <div className="message-content">
                  <div className="message-bubble">
                    <div className="typing-indicator">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Area */}
          <div className="chat-input-area">
            <div className="input-suggestions" id="inputSuggestions">
              <button className="suggestion-chip" onClick={() => handleSuggestion('Help me plan a budget for a 100-person event')}>
                💰 Budget for 100-person event
              </button>
              <button className="suggestion-chip" onClick={() => handleSuggestion('What documents do I need for a campus event?')}>
                📄 Required documents
              </button>
              <button className="suggestion-chip" onClick={() => handleSuggestion('How do I choose the right venue?')}>
                📍 Venue selection tips
              </button>
              <button className="suggestion-chip" onClick={() => handleSuggestion('Give me marketing strategies for my event')}>
                📢 Marketing strategies
              </button>
              <button className="suggestion-chip" onClick={() => handleSuggestion('Help me write a proposal for a tech workshop event')}>
                📝 Generate proposal
              </button>
            </div>
            
            <div className="input-container">
              <button className="btn-icon attach-btn" onClick={() => alert('File attachment feature coming soon')} title="Attach File">
                <i className="fas fa-paperclip"></i>
              </button>
              <textarea 
                ref={textareaRef}
                id="chatInput" 
                placeholder="Ask me anything about event planning..." 
                rows="1"
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onInput={autoResizeTextarea}
              />
              <button className="btn-icon send-btn" onClick={handleSendMessage} id="sendBtn">
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </main>
      </div>
    </Layout>
  );
};

export default AIAdvisor;