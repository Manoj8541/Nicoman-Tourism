import React from 'react';
import { FaExternalLinkAlt } from 'react-icons/fa';

export function parseMessageTokens(text) {
  if (!text) return [];
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  return text.split(tokenRegex).filter(Boolean);
}

export default function FormattedBotMessage({ text, onNavigate }) {
  if (!text) return null;
  const lines = text.split('\n');

  return (
    <div className="space-y-1.5 leading-relaxed text-sm">
      {lines.map((line, lineIdx) => {
        if (!line.trim()) {
          return <div key={lineIdx} className="h-1.5" />;
        }

        const tokens = parseMessageTokens(line);

        return (
          <div key={lineIdx} className="break-words">
            {tokens.map((token, tokIdx) => {
              const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
              if (linkMatch) {
                const [, label, url] = linkMatch;
                const isExternal = url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//');
                return (
                  <a
                    key={tokIdx}
                    href={url}
                    onClick={(e) => {
                      if (url === '#advisory') {
                        e.preventDefault();
                        window.dispatchEvent(new CustomEvent('open-travel-advisory'));
                        return;
                      }
                      if (!isExternal) {
                        e.preventDefault();
                        onNavigate(url);
                      }
                    }}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center gap-1 font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 underline decoration-teal-400/50 hover:decoration-teal-400 transition-colors cursor-pointer"
                  >
                    <span>{label}</span>
                    {isExternal && <FaExternalLinkAlt className="w-2.5 h-2.5 opacity-70 inline" />}
                  </a>
                );
              }

              const boldMatch = token.match(/^\*\*([^*]+)\*\*$/);
              if (boldMatch) {
                return (
                  <strong key={tokIdx} className="font-bold text-gray-900 dark:text-white">
                    {boldMatch[1]}
                  </strong>
                );
              }

              const codeMatch = token.match(/^`([^`]+)`$/);
              if (codeMatch) {
                return (
                  <code
                    key={tokIdx}
                    className="px-1.5 py-0.5 text-xs rounded bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 font-mono border border-teal-200/60 dark:border-teal-800/60"
                  >
                    {codeMatch[1]}
                  </code>
                );
              }

              return <span key={tokIdx}>{token}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
}
