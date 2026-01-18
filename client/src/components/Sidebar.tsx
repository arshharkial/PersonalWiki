
import React from 'react';
import { FileText, Plus, RefreshCw } from 'lucide-react';

interface SidebarProps {
    files: string[];
    activeFile: string | null;
    onSelect: (filename: string) => void;
    onCreate: () => void;
    onSync: () => void;
    isSyncing: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ files, activeFile, onSelect, onCreate, onSync, isSyncing }) => {
    return (
        <div className="w-64 bg-gray-50 border-r border-gray-200 h-full flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white shadow-sm">
                <h1 className="font-bold text-lg text-gray-800 tracking-tight">Personal Wiki</h1>
                <div className="flex gap-2">
                    <button
                        onClick={onSync}
                        className={`p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors ${isSyncing ? 'animate-spin' : ''}`}
                        title="Sync with Git"
                    >
                        <RefreshCw size={18} />
                    </button>
                    <button
                        onClick={onCreate}
                        className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors"
                        title="New Note"
                    >
                        <Plus size={18} />
                    </button>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
                {files.map(file => (
                    <button
                        key={file}
                        onClick={() => onSelect(file)}
                        className={`w-full text-left px-3 py-2 rounded-md mb-1 flex items-center gap-2 text-sm transition-all duration-200 ${activeFile === file
                                ? 'bg-blue-50 text-blue-600 font-medium shadow-sm'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        <FileText size={16} className={activeFile === file ? 'text-blue-500' : 'text-gray-400'} />
                        <span className="truncate">{file.replace('.md', '')}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};
