import React, { useState, useCallback } from 'react';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyCode = useCallback((code: string, index: number) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    });
  }, []);

  const renderMarkdown = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let i = 0;
    let codeBlockIndex = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Code block
      if (line.trim().startsWith('```')) {
        const lang = line.trim().slice(3).trim() || 'code';
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing ```
        const code = codeLines.join('\n');
        const idx = codeBlockIndex++;
        elements.push(
          <div key={`code-${idx}`} className="code-block-wrapper">
            <div className="code-block-header">
              <span>{lang}</span>
              <button className="code-copy-btn" onClick={() => copyCode(code, idx)}>
                {copiedIndex === idx ? '✓ Copied' : '📋 Copy'}
              </button>
            </div>
            <pre><code>{code}</code></pre>
          </div>
        );
        continue;
      }

      // Headers
      if (line.startsWith('### ')) {
        elements.push(<h3 key={i}>{renderInline(line.slice(4))}</h3>);
        i++; continue;
      }
      if (line.startsWith('## ')) {
        elements.push(<h2 key={i}>{renderInline(line.slice(3))}</h2>);
        i++; continue;
      }
      if (line.startsWith('# ')) {
        elements.push(<h1 key={i}>{renderInline(line.slice(2))}</h1>);
        i++; continue;
      }

      // Horizontal rule
      if (line.trim() === '---' || line.trim() === '***') {
        elements.push(<hr key={i} />);
        i++; continue;
      }

      // Blockquote
      if (line.startsWith('> ')) {
        const quoteLines: string[] = [line.slice(2)];
        i++;
        while (i < lines.length && lines[i].startsWith('> ')) {
          quoteLines.push(lines[i].slice(2));
          i++;
        }
        elements.push(
          <blockquote key={i}>{quoteLines.map((l, j) => <p key={j}>{renderInline(l)}</p>)}</blockquote>
        );
        continue;
      }

      // Unordered list
      if (line.match(/^[\s]*[-*]\s/)) {
        const listItems: string[] = [];
        while (i < lines.length && lines[i].match(/^[\s]*[-*]\s/)) {
          listItems.push(lines[i].replace(/^[\s]*[-*]\s/, ''));
          i++;
        }
        elements.push(
          <ul key={i}>{listItems.map((item, j) => <li key={j}>{renderInline(item)}</li>)}</ul>
        );
        continue;
      }

      // Ordered list
      if (line.match(/^[\s]*\d+\.\s/)) {
        const listItems: string[] = [];
        while (i < lines.length && lines[i].match(/^[\s]*\d+\.\s/)) {
          listItems.push(lines[i].replace(/^[\s]*\d+\.\s/, ''));
          i++;
        }
        elements.push(
          <ol key={i}>{listItems.map((item, j) => <li key={j}>{renderInline(item)}</li>)}</ol>
        );
        continue;
      }

      // Empty line
      if (line.trim() === '') {
        i++; continue;
      }

      // Regular paragraph
      elements.push(<p key={i}>{renderInline(line)}</p>);
      i++;
    }

    return elements;
  };

  const renderInline = (text: string): React.ReactNode => {
    // Bold + Italic
    let result = text;
    const parts: React.ReactNode[] = [];
    
    // Simple regex-based inline parsing
    const regex = /(\*\*\*(.*?)\*\*\*|\*\*(.*?)\*\*|\*(.*?)\*|`(.*?)`|\[(.*?)\]\((.*?)\))/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(result)) !== null) {
      if (match.index > lastIndex) {
        parts.push(result.slice(lastIndex, match.index));
      }

      if (match[2] !== undefined) {
        parts.push(<strong key={match.index}><em>{match[2]}</em></strong>);
      } else if (match[3] !== undefined) {
        parts.push(<strong key={match.index}>{match[3]}</strong>);
      } else if (match[4] !== undefined) {
        parts.push(<em key={match.index}>{match[4]}</em>);
      } else if (match[5] !== undefined) {
        parts.push(<code key={match.index}>{match[5]}</code>);
      } else if (match[6] !== undefined && match[7] !== undefined) {
        parts.push(
          <a key={match.index} href={match[7]} target="_blank" rel="noopener noreferrer">
            {match[6]}
          </a>
        );
      }

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < result.length) {
      parts.push(result.slice(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return <div className="markdown-content">{renderMarkdown(content)}</div>;
};

export default MarkdownRenderer;
