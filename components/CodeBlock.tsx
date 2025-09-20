import React, { useEffect, useState } from 'react';
import { CopyIcon } from './icons/CopyIcon';

// This is to inform TypeScript that Prism can be on the window object
declare global {
  interface Window {
    Prism: any;
  }
}

interface CodeBlockProps {
  language: string;
  code: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (window.Prism) {
      window.Prism.highlightAll();
    }
  }, [code, language]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  return (
    <div className="relative my-4 rounded-lg bg-gray-900/70 text-sm">
      <div className="flex justify-between items-center px-4 py-1.5 border-b border-gray-700">
        <span className="text-gray-400 text-xs font-sans">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 text-gray-400 hover:text-white transition-colors text-xs font-sans"
        >
          <CopyIcon />
          <span>{isCopied ? 'Copied!' : 'Copy code'}</span>
        </button>
      </div>
      <pre className="!bg-transparent !p-4 !m-0 overflow-auto">
        <code className={`language-${language}`}>{code}</code>
      </pre>
    </div>
  );
};
