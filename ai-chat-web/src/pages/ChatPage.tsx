import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import MarkdownRenderer from '../components/MarkdownRenderer';
import TypingIndicator from '../components/TypingIndicator';
import VoiceInput from '../components/VoiceInput';
import FileUpload from '../components/FileUpload';
import '../styles/ChatPage.css';

interface Message {
  id: number;
  role: string;
  content: string;
  createdAt: string;
  tokenCount: number;
  messageType?: string;
  imageUrl?: string;
  feedback?: 'liked' | 'disliked' | null;
}

interface Conversation {
  id: number;
  title: string;
  systemPrompt: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  messages: Message[];
}

const WELCOME_PROMPTS = [
  '💡 Explain quantum computing simply',
  '🧑‍💻 Write a Python sorting algorithm',
  '📝 Help me write a professional email',
  '🧮 Solve a math problem step by step',
  '🌍 Tell me about climate change',
  '🎨 Suggest a creative project idea',
];

const ChatPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  // State
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingPhase, setTypingPhase] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [attachedPreview, setAttachedPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<Message[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatMainRef = useRef<HTMLDivElement>(null);

  // Keep messagesRef in sync (fixes streaming closure bug)
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
    }
  }, [inputValue]);

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  const handleDragLeave = useCallback(() => setIsDragging(false), []);
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileAttach(file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileAttach = useCallback((file: File) => {
    setAttachedFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setAttachedPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setAttachedPreview(null);
    }
    showToast(`File attached: ${file.name}`, 'info');
  }, [showToast]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          handleFileAttach(blob);
          e.preventDefault();
        }
      }
    }
  }, [handleFileAttach]);

  const removeAttachment = () => {
    setAttachedFile(null);
    setAttachedPreview(null);
  };

  // API Calls
  const loadConversations = async () => {
    try {
      const response = await fetch('/api/conversation', {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      if (!response.ok) {
        if (response.status === 401) { logout(); return; }
        throw new Error('Failed to load');
      }
      const data = await response.json();
      setConversations(data);
      if (data.length > 0 && !currentConversation) {
        selectConversation(data[0]);
      }
    } catch (err) {
      console.error('Failed to load conversations', err);
    }
  };

  const selectConversation = async (conv: Conversation) => {
    setCurrentConversation(conv);
    setSidebarOpen(false);
    try {
      const response = await fetch(`/api/conversation/${conv.id}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      if (!response.ok) throw new Error('Failed');
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (err) {
      console.error('Failed to load conversation', err);
      showToast('Failed to load conversation', 'error');
    }
  };

  const createNewConversation = async (): Promise<Conversation | null> => {
    try {
      const response = await fetch('/api/conversation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          title: 'New Conversation',
          systemPrompt: 'You are Aura, a friendly human-like assistant. Speak naturally and be extremely concise. Your responses should usually be just one or two sentences. Avoid lists, formal structure, and excessive enthusiasm. Just be simple and direct.',
        }),
      });
      if (!response.ok) throw new Error('Failed');
      const newConv = await response.json();
      setConversations(prev => [newConv, ...prev]);
      setCurrentConversation(newConv);
      setMessages([]);
      setSidebarOpen(false);
      showToast('New conversation created', 'success');
      return newConv;
    } catch (err) {
      showToast('Failed to create conversation', 'error');
      return null;
    }
  };

  const deleteConversation = async (e: React.MouseEvent, convId: number) => {
    e.stopPropagation();
    try {
      await fetch(`/api/conversation/${convId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      setConversations(prev => prev.filter(c => c.id !== convId));
      if (currentConversation?.id === convId) {
        setCurrentConversation(null);
        setMessages([]);
      }
      showToast('Conversation deleted', 'info');
    } catch (err) {
      showToast('Failed to delete', 'error');
    }
  };

  // Send Message with streaming
  const sendMessage = async (content?: string) => {
    const msgContent = content || inputValue.trim();
    if (!msgContent) return;

    let conv = currentConversation;
    if (!conv) {
      setLoading(true);
      setTypingPhase('Starting a new conversation...');
      conv = await createNewConversation();
      if (!conv) {
        setLoading(false);
        setTypingPhase('');
        return;
      }
    }

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: msgContent,
      createdAt: new Date().toISOString(),
      tokenCount: 0,
      messageType: attachedFile ? (attachedFile.type.startsWith('image/') ? 'image' : 'file') : 'text',
      imageUrl: attachedPreview || undefined,
    };

    const updatedMessages = [...messagesRef.current, userMessage];
    setMessages(updatedMessages);
    messagesRef.current = updatedMessages;
    setInputValue('');
    removeAttachment();
    setLoading(true);
    setTypingPhase('Understanding your message...');

    try {
      // Prepare request body
      const body: any = { message: msgContent };
      if (attachedFile?.type.startsWith('image/') && attachedPreview) {
        body.messageType = 'image';
        body.imageUrl = attachedPreview;
      }

      setTypingPhase('Generating response...');

      const response = await fetch(
        `/api/chat/${conv.id}/message-stream`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user?.token}`,
          },
          body: JSON.stringify(body),
        }
      );

      if (!response.ok) {
        if (response.status === 401) { logout(); return; }
        throw new Error(`Server error: ${response.status}`);
      }

      let fullResponse = '';
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        const assistantId = Date.now() + 1;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });

          // Parse streaming JSON chunks
          const jsonChunks = chunk.split('\n').filter(l => l.trim());
          for (let jsonStr of jsonChunks) {
            // Remove 'data: ' prefix if it exists
            if (jsonStr.startsWith('data: ')) {
              jsonStr = jsonStr.slice(6);
            }

            try {
              const parsed = JSON.parse(jsonStr);
              // Check both reply and content for compatibility
              const chunkText = parsed.reply || parsed.content;
              if (chunkText) {
                fullResponse += chunkText;
              }
            } catch (e) {
              // If not JSON, treat as plain text (but only if it's not a data: line that failed)
              if (!jsonStr.startsWith('data: ')) {
                fullResponse += jsonStr;
              }
            }
          }

          setTypingPhase('');

          const assistantMessage: Message = {
            id: assistantId,
            role: 'assistant',
            content: fullResponse,
            createdAt: new Date().toISOString(),
            tokenCount: 0,
          };

          const currentMsgs = messagesRef.current;
          const lastMsg = currentMsgs[currentMsgs.length - 1];
          let newMsgs;
          if (lastMsg?.role === 'assistant' && lastMsg.id === assistantId) {
            newMsgs = [...currentMsgs.slice(0, -1), assistantMessage];
          } else {
            newMsgs = [...currentMsgs, assistantMessage];
          }
          setMessages(newMsgs);
          messagesRef.current = newMsgs;
        }
      }

      // If no streaming response, try non-streaming
      if (!fullResponse) {
        const fallbackResp = await fetch(
          `/api/chat/${conv.id}/message`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${user?.token}`,
            },
            body: JSON.stringify({ message: msgContent }),
          }
        );
        if (fallbackResp.ok) {
          const data = await fallbackResp.json();
          const aMsg: Message = {
            id: data.id,
            role: 'assistant',
            content: data.reply || data.content,
            createdAt: data.createdAt,
            tokenCount: data.tokenCount || 0,
          };
          const newMsgs = [...messagesRef.current, aMsg];
          setMessages(newMsgs);
          messagesRef.current = newMsgs;
        }
      }
    } catch (err: any) {
      console.error('Failed to send message', err);
      showToast('Failed to send message. Please try again.', 'error');
    } finally {
      setLoading(false);
      setTypingPhase('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Message Actions
  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    showToast('Message copied to clipboard', 'success');
  };

  const regenerateMessage = async () => {
    if (messages.length < 2) return;
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (!lastUserMsg) return;

    // Remove last assistant message
    const newMsgs = messages.filter((_, i) => i < messages.length - 1);
    setMessages(newMsgs);
    messagesRef.current = newMsgs;
    sendMessage(lastUserMsg.content);
  };

  const setFeedback = (msgId: number, type: 'liked' | 'disliked') => {
    setMessages(prev => prev.map(m =>
      m.id === msgId ? { ...m, feedback: m.feedback === type ? null : type } : m
    ));
    showToast(type === 'liked' ? 'Thanks for the feedback! 👍' : 'We\'ll try to improve 📝', 'info');
  };

  // Voice input handler
  const handleVoiceTranscript = (text: string) => {
    setInputValue(prev => prev + (prev ? ' ' : '') + text);
    showToast('Voice captured!', 'success');
  };

  // Filtered conversations
  const filteredConversations = conversations.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getUserInitials = () => {
    const name = user?.displayName || user?.username || 'U';
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="chat-container">
      {/* Mobile Toggle */}
      <button
        className="mobile-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? '✕' : '☰'}
      </button>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="mobile-overlay open" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ========== SIDEBAR ========== */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-logo">🤖</div>
            <h2>Aura-AI-Bot</h2>
          </div>
          <button
            id="new-chat-btn"
            className="new-chat-btn"
            onClick={createNewConversation}
          >
            ✚ New Chat
          </button>
        </div>

        {/* Search */}
        <div className="sidebar-search">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              id="search-conversations"
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="conversations-list">
          {filteredConversations.length === 0 && (
            <div style={{
              textAlign: 'center', padding: '40px 20px',
              color: 'var(--text-muted)', fontSize: 13,
            }}>
              {searchQuery ? 'No matching conversations' : 'No conversations yet'}
            </div>
          )}
          {filteredConversations.map((conv) => (
            <div
              key={conv.id}
              className={`conversation-item ${currentConversation?.id === conv.id ? 'active' : ''}`}
              onClick={() => selectConversation(conv)}
            >
              <span className="conv-icon">💬</span>
              <span className="conv-title">{conv.title}</span>
              <button
                className="conv-delete"
                onClick={(e) => deleteConversation(e, conv.id)}
                title="Delete conversation"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar">{getUserInitials()}</div>
            <div className="user-details">
              <div className="user-name">{user?.displayName || user?.username}</div>
              <div className="user-status">
                <span className="status-dot" />
                Online
              </div>
            </div>
          </div>
          <button id="logout-btn" className="logout-btn" onClick={logout}>
            🚪 Sign Out
          </button>
        </div>
      </div>

      {/* ========== CHAT MAIN ========== */}
      <div
        className="chat-main"
        ref={chatMainRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Drag overlay */}
        {isDragging && (
          <div className="file-drop-overlay">
            <div className="file-drop-content">
              <div className="file-drop-icon">📁</div>
              <div className="file-drop-text">Drop file here</div>
            </div>
          </div>
        )}

        {/* Chat Header */}
        <div className="chat-header">
          <div className="chat-header-left">
            <div>
              <div className="chat-title">
                {currentConversation?.title || 'Aura-AI-Bot'}
              </div>
              <div className="chat-status">
                {loading ? '🟡 AI is thinking...' : '🟢 Ready'}
              </div>
            </div>
          </div>
          <div className="chat-header-actions">
            <button
              className="header-action-btn"
              onClick={() => {
                if (currentConversation) {
                  selectConversation(currentConversation);
                  showToast('Chat refreshed', 'info');
                }
              }}
              title="Refresh chat"
            >
              🔄
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="messages-container">
          {messages.length === 0 && !loading ? (
            <div className="welcome-state">
              <div className="welcome-icon">🤖</div>
              <h2 className="welcome-title">How can I help you today?</h2>
              <p className="welcome-subtitle">
                I'm your AI assistant — I can help with coding, writing, analysis,
                problem-solving, and much more. Just ask!
              </p>
              <div className="welcome-chips">
                {WELCOME_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    className="welcome-chip"
                    onClick={() => {
                      if (!currentConversation) {
                        createNewConversation().then(() => {
                          setTimeout(() => setInputValue(prompt), 300);
                        });
                      } else {
                        setInputValue(prompt);
                      }
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <div key={`${msg.id}-${idx}`} className={`message ${msg.role}`}>
                  <div className="message-avatar">
                    {msg.role === 'assistant' ? '🤖' : '👤'}
                  </div>
                  <div className="message-body">
                    <div className="message-content">
                      {msg.role === 'assistant' ? (
                        <MarkdownRenderer content={msg.content} />
                      ) : (
                        <>
                          {msg.imageUrl && (
                            <img
                              src={msg.imageUrl}
                              alt="Attached"
                              className="message-image"
                            />
                          )}
                          {msg.content}
                        </>
                      )}
                    </div>

                    {/* AI Badge + Actions */}
                    {msg.role === 'assistant' && (
                      <>
                        <div className="ai-badge">
                          <span className="ai-badge-dot" />
                          AI Generated
                        </div>
                        <div className="message-actions">
                          <button
                            className="msg-action-btn"
                            onClick={() => copyMessage(msg.content)}
                            title="Copy"
                          >
                            📋
                          </button>
                          <button
                            className={`msg-action-btn ${msg.feedback === 'liked' ? 'liked' : ''}`}
                            onClick={() => setFeedback(msg.id, 'liked')}
                            title="Like"
                          >
                            👍
                          </button>
                          <button
                            className={`msg-action-btn ${msg.feedback === 'disliked' ? 'disliked' : ''}`}
                            onClick={() => setFeedback(msg.id, 'disliked')}
                            title="Dislike"
                          >
                            👎
                          </button>
                          {idx === messages.length - 1 && (
                            <button
                              className="msg-action-btn"
                              onClick={regenerateMessage}
                              title="Regenerate"
                            >
                              🔄
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}

              {loading && <TypingIndicator phase={typingPhase} />}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="input-area">
          {/* Attachment Preview */}
          {attachedFile && (
            <div className="input-attachments">
              <div className="attachment-preview">
                {attachedPreview ? (
                  <img src={attachedPreview} alt="" className="attachment-img-preview" />
                ) : (
                  <span className="attachment-icon">📄</span>
                )}
                <span>{attachedFile.name}</span>
                <button className="attachment-remove" onClick={removeAttachment}>✕</button>
              </div>
            </div>
          )}

          <form className="message-input-form" onSubmit={handleSubmit}>
            <div className="input-tools">
              <FileUpload
                onFileSelect={handleFileAttach}
                disabled={loading}
              />
              <VoiceInput
                onTranscript={handleVoiceTranscript}
                disabled={loading}
              />
            </div>

            <textarea
              ref={textareaRef}
              id="message-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={loading ? 'AI is thinking...' : 'Type your message or paste a screenshot...'}
              disabled={loading}
              rows={1}
            />

            <button
              id="send-btn"
              type="submit"
              className="send-btn"
              disabled={loading || (!inputValue.trim() && !attachedFile)}
              title="Send message"
            >
              {loading ? (
                <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
              ) : '➤'}
            </button>
          </form>

          <div className="input-disclaimer">
            AI can make mistakes. Please verify important information.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
