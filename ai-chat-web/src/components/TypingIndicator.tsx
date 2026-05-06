import React from 'react';

interface TypingIndicatorProps {
  phase?: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ phase }) => {
  return (
    <div className="typing-indicator">
      <div className="message-avatar" style={{
        width: 32, height: 32, borderRadius: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14, flexShrink: 0,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.2)',
      }}>
        🤖
      </div>
      <div>
        <div className="typing-dots">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
        </div>
        {phase && <div className="typing-label">{phase}</div>}
      </div>
    </div>
  );
};

export default TypingIndicator;
