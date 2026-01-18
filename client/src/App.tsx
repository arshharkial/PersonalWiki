
import { useEffect, useState, useCallback, useRef } from 'react';
import { api } from './api';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { GraphView } from './components/GraphView';
import { Network } from 'lucide-react';

// Debounce helper
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

function App() {
  const [files, setFiles] = useState<string[]>([]);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [content, setContent] = useState<string>('');
  const [fileCache, setFileCache] = useState<Record<string, string>>({});
  const [isSyncing, setIsSyncing] = useState(false);
  const [viewMode, setViewMode] = useState<'editor' | 'graph'>('editor');

  const contentRef = useRef(content);
  contentRef.current = content;

  const debouncedContent = useDebounce(content, 500);

  const loadFiles = useCallback(async () => {
    const list = await api.fetchFiles();
    setFiles(list);
    // Preload all for graph?
    // For now, let's just load them when needed or lazily.
    // Actually GraphView needs all content to build links.
    // Optimization: Load all metadata/content in background?
    // For prototype: Load all on startup (inefficient for large wikis but fine for now).
    const cache: Record<string, string> = {};
    await Promise.all(list.map(async (f) => {
      const { content } = await api.loadFile(f);
      cache[f] = content;
    }));
    setFileCache(cache);
  }, []);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  useEffect(() => {
    if (activeFile && content !== fileCache[activeFile]) {
      // Update cache immediately for UI responsiveness
      setFileCache(prev => ({ ...prev, [activeFile]: content }));
    }
  }, [content, activeFile, fileCache]);

  // Auto-save effect
  useEffect(() => {
    if (activeFile) {
      const toSave = debouncedContent;
      // Only save if different from what we loaded? 
      // Actually we don't have "original" state here easily, but saving essentially always is fine for debounced.
      // We could track "isDirty".
      api.saveFile(activeFile, toSave).catch(console.error);
    }
  }, [debouncedContent, activeFile]);

  const handleSelectFile = async (filename: string) => {
    // If not ending in .md, add it
    if (!filename.endsWith('.md')) filename += '.md';

    // Check if exists
    if (!files.includes(filename)) {
      // Create new
      const newFiles = [...files, filename];
      setFiles(newFiles);
      setFileCache(prev => ({ ...prev, [filename]: '' }));
    }

    // Load content
    if (fileCache[filename] !== undefined) {
      setContent(fileCache[filename]);
    } else {
      const { content } = await api.loadFile(filename);
      setContent(content);
      setFileCache(prev => ({ ...prev, [filename]: content }));
    }
    setActiveFile(filename);
    setViewMode('editor');
  };

  const handleCreate = () => {
    const name = prompt("Enter note name:");
    if (name) {
      handleSelectFile(name);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await api.sync();
      alert(res.message);
      await loadFiles(); // Refresh
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-white">
      <Sidebar
        files={files}
        activeFile={activeFile}
        onSelect={handleSelectFile}
        onCreate={handleCreate}
        onSync={handleSync}
        isSyncing={isSyncing}
      />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Bar for View Switch, maybe? */}
        <div className="h-12 border-b border-gray-200 flex items-center px-4 justify-end bg-white">
          <button
            onClick={() => setViewMode(viewMode === 'editor' ? 'graph' : 'editor')}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 font-medium px-3 py-1.5 rounded-md hover:bg-gray-100 transition-colors"
          >
            <Network size={16} />
            {viewMode === 'editor' ? 'Graph View' : 'Editor View'}
          </button>
        </div>

        <div className="flex-1 overflow-hidden relative">
          {viewMode === 'graph' ? (
            <GraphView
              files={Object.entries(fileCache).map(([filename, content]) => ({ filename, content }))}
              onNodeClick={handleSelectFile}
            />
          ) : (
            activeFile ? (
              <Editor content={content} onChange={setContent} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 flex-col gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <Network size={32} className="opacity-50" />
                </div>
                <p className="font-medium">Select a note or view the graph to get started</p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
