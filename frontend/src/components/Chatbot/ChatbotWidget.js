import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

function ChatbotWidget({ currentUser }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const navigate = useNavigate();

    // Initial welcome message with role-aware logic
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            let welcomeText = `Hello${currentUser ? ` ${currentUser.firstName}` : ''}! 👋 `;
            
            if (currentUser) {
                switch(currentUser.role) {
                    case 'student':
                        welcomeText += 'How can I help you with campus events and clubs today?';
                        break;
                    case 'organizer':
                        welcomeText += 'Need help planning or managing your events? I\'m here to assist!';
                        break;
                    case 'admin':
                        welcomeText += 'How can I assist with system management and approvals today?';
                        break;
                    default:
                        welcomeText += 'How can I help you with campus events and clubs today?';
                }
            } else {
                welcomeText += 'I\'m your Campus Events assistant. You can ask me about events, clubs, or how to register!';
            }
            
            setMessages([
                { 
                    text: welcomeText,
                    sender: 'bot' 
                }
            ]);
        }
    }, [isOpen, currentUser, messages.length]);

    // Scroll to bottom when messages change
    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const toggleChatbot = () => {
        // Redirect logged-in users to AI Advisor page if asking for advanced features
        if (currentUser && input.toLowerCase().includes('ai advisor')) {
            navigate('/ai-advisor');
            return;
        }
        
        // If user is logged in and clicks the button, redirect to AI Advisor
        if (currentUser && !isOpen) {
            navigate('/ai-advisor');
            return;
        }
        
        setIsOpen(!isOpen);
    };

    const getBotResponse = (message) => {
        const lowerMessage = message.toLowerCase();
        const limited = !currentUser;

        // Gate advanced topics for guests
        if (limited) {
            const restrictedIntents = [
                'create event', 'my proposal', 'proposal', 'dashboard', 'rsvp', 
                'check-in', 'notifications', 'settings', 'profile', 'organizer', 
                'submit', 'budget', 'ai advisor', 'admin', 'manage', 'approve'
            ];
            
            if (restrictedIntents.some(key => lowerMessage.includes(key))) {
                return 'Please login to use this feature. As a guest, you can ask about upcoming events, clubs, or how to register.';
            }
        }

        // Event-related queries
        if (lowerMessage.includes('event') || (lowerMessage.includes('what') && lowerMessage.includes('happening'))) {
            return 'You can browse all upcoming events on our Events page! Click on any event to see details and RSVP.';
        }

        // Club-related queries
        if (lowerMessage.includes('club') || lowerMessage.includes('join')) {
            return 'Visit the Clubs page to explore different clubs by category. You can join clubs that match your interests!';
        }

        // Registration help
        if (lowerMessage.includes('register') || lowerMessage.includes('sign up') || lowerMessage.includes('account')) {
            return 'Click "Register" in the top menu. Choose Student/User or Organizer, then fill in your details.';
        }

        // Login help
        if (lowerMessage.includes('login') || lowerMessage.includes('sign in')) {
            return 'Use the "Login" button in the top menu. Forgot your password? Try the forgot password option.';
        }

        // Create event
        if (lowerMessage.includes('create') && lowerMessage.includes('event')) {
            if (currentUser?.role === 'organizer' || currentUser?.role === 'admin') {
                return 'Go to Dashboard → "Create Event". Fill details and submit for approval! Need help with any specific part?';
            } else if (currentUser) {
                return 'Event creation requires organizer privileges. Contact admin if you need this access.';
            }
        }

        // Calendar
        if (lowerMessage.includes('calendar') || lowerMessage.includes('schedule')) {
            return 'Check out the Calendar page to see all events in a monthly view!';
        }

        // Contact/Support
        if (lowerMessage.includes('contact') || lowerMessage.includes('support') || lowerMessage.includes('help')) {
            return 'Visit our Help Center or Contact Us page for support.';
        }

        // Greeting
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            return 'Hello! 😊 How can I assist you with Campus Events today?';
        }

        // Thank you
        if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
            return 'You\'re welcome! Feel free to ask if you need anything else. 🎉';
        }

        // Budget questions
        if (lowerMessage.includes('budget')) {
            return 'For event budgets: 3% of ticket revenue goes to admin. Use our AI Advisor for detailed budget planning!';
        }

        // Proposal questions
        if (lowerMessage.includes('proposal')) {
            if (currentUser?.role === 'organizer' || currentUser?.role === 'admin') {
                return 'Submit proposals from your dashboard. They\'ll be reviewed within 24 hours. Need format help?';
            }
            return 'Proposals require organizer access. Please login as an organizer.';
        }

        // Default response
        return 'I\'m here to help! Ask about events, clubs, registration, or how to use the platform.';
    };

    const handleSend = () => {
        if (!input.trim()) return;

        const userMessage = { text: input, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);

        // Simulate bot response
        setTimeout(() => {
            setIsTyping(false);
            const response = getBotResponse(input);
            setMessages(prev => [...prev, { text: response, sender: 'bot' }]);
        }, 800);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // Quick questions based on user role
    const getQuickQuestions = () => {
        const common = [
            "How do I join a club?",
            "What events are happening?",
            "How do I register?"
        ];

        if (!currentUser) return common;

        switch(currentUser.role) {
            case 'student':
                return [
                    "How do I join a club?",
                    "View my registered events",
                    "Check club membership status",
                    "Find free events"
                ];
            case 'organizer':
                return [
                    "Create an event budget",
                    "Submit event proposal",
                    "Check proposal status",
                    "Marketing tips for events",
                    "View event attendance"
                ];
            case 'admin':
                return [
                    "Review pending proposals",
                    "Manage users",
                    "View system reports",
                    "Check event compliance"
                ];
            default:
                return common;
        }
    };

    const quickQuestions = getQuickQuestions();

    return (
        <div className="chatbot-widget">
            <button 
                className="chatbot-toggle" 
                onClick={toggleChatbot}
                aria-label="Open chatbot"
                title={currentUser ? "Go to AI Advisor" : "Open chat assistant"}
            >
                <i className="fas fa-robot"></i>
            </button>
            
            {isOpen && (
                <div className="chatbot-window show">
                    <div className="chatbot-header">
                        <h3>
                            <i className="fas fa-robot"></i> 
                            {currentUser ? 'AI Assistant' : 'Campus Assistant'}
                        </h3>
                        <button 
                            className="chatbot-close" 
                            onClick={() => setIsOpen(false)}
                            aria-label="Close chatbot"
                        >
                            <i className="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div className="chatbot-messages">
                        {messages.map((msg, index) => (
                            <div key={index} className={`chat-message ${msg.sender}`}>
                                <div className="message-bubble">
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        
                        {isTyping && (
                            <div className="chat-message bot">
                                <div className="message-bubble">
                                    <div className="typing-indicator">
                                        <span>.</span>
                                        <span>.</span>
                                        <span>.</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {messages.length === 1 && (
                            <div className="quick-questions">
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                    Quick questions:
                                </p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {quickQuestions.map((question, index) => (
                                        <button
                                            key={index}
                                            onClick={() => {
                                                setInput(question);
                                                setTimeout(() => handleSend(), 100);
                                            }}
                                            style={{
                                                padding: '0.5rem 0.75rem',
                                                background: 'var(--light-bg)',
                                                border: '1px solid var(--border-color)',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem',
                                                cursor: 'pointer',
                                                color: 'var(--text-primary)',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.target.style.background = 'var(--primary-light)'}
                                            onMouseLeave={(e) => e.target.style.background = 'var(--light-bg)'}
                                        >
                                            {question}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        <div ref={messagesEndRef} />
                    </div>
                    
                    <div className="chatbot-input">
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder={currentUser ? "Ask about events, proposals, or management..." : "Ask about events, clubs, or registration..."}
                            autoFocus
                        />
                        <button 
                            onClick={handleSend} 
                            disabled={!input.trim()}
                            className={!input.trim() ? 'disabled' : ''}
                        >
                            <i className="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ChatbotWidget;