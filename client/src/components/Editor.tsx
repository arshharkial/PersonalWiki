
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';

interface EditorProps {
    content: string;
    onChange: (content: string) => void;
    readOnly?: boolean;
}

export const Editor: React.FC<EditorProps> = ({ content, onChange, readOnly }) => {
    const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

    // Simple auto-resize or fix height
    return (
        <div className="flex flex-col h-full bg-white">
            <div className="flex border-b border-gray-200 bg-gray-50 px-4">
                <button
                    className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${activeTab === 'edit' ? 'border-blue-500 text-blue-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setActiveTab('edit')}
                >
                    Editor
                </button>
                <button
                    className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${activeTab === 'preview' ? 'border-blue-500 text-blue-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setActiveTab('preview')}
                >
                    Preview
                </button>
            </div>

            <div className="flex-1 overflow-auto relative">
                {activeTab === 'edit' ? (
                    <textarea
                        className="w-full h-full p-8 outline-none resize-none font-mono text-gray-800 text-sm leading-relaxed"
                        value={content}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="# Start typing..."
                        disabled={readOnly}
                    />
                ) : (
                    <div className="prose prose-slate max-w-none p-8">
                        <ReactMarkdown>{content}</ReactMarkdown>
                    </div>
                )}
            </div>
        </div>
    );
};
