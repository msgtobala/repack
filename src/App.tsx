import { useState } from 'react';

import ExtractTab from './components/ExtractTab';
import AnalyzeTab from './components/AnalyzeTab';

function App() {
  const [activeTab, setActiveTab] = useState<'extract' | 'analyze'>('extract');

  return (
    <div className="w-[500px] min-h-[650px] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.12)] rounded overflow-hidden border border-gray-200/60">
      {/* Header */}
      <header className="relative bg-gradient-to-br from-primary-600 via-primary-500 to-violet-600 text-white px-6 py-8 overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMzAiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-20"></div>
        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center shadow-md ring-1 ring-white/20">
            <span className="material-symbols-outlined text-white text-xl">description</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight mb-0.5">Re:Mark</h1>
            <p className="text-xs font-medium opacity-90">
              Extract & Analyze Web Pages
            </p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex bg-gray-50/50 border-b border-gray-200/60">
        <button
          onClick={() => setActiveTab('extract')}
          className={`flex-1 py-3.5 px-4 text-sm font-semibold transition-all duration-200 relative group ${
            activeTab === 'extract'
              ? 'text-primary-600 bg-white'
              : 'text-gray-500 hover:text-gray-700 hover:bg-white/60'
          }`}
        >
          {activeTab === 'extract' && (
            <>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-500 to-violet-500" />
              <div className="absolute inset-0 bg-gradient-to-b from-primary-50/20 to-transparent" />
            </>
          )}
          <span className="relative z-10 flex items-center justify-center gap-2">
            <span className={`material-symbols-outlined text-base ${activeTab === 'extract' ? 'opacity-100' : 'opacity-60'}`}>article</span>
            <span>Extract</span>
          </span>
        </button>
        <button
          onClick={() => setActiveTab('analyze')}
          className={`flex-1 py-3.5 px-4 text-sm font-semibold transition-all duration-200 relative group ${
            activeTab === 'analyze'
              ? 'text-primary-600 bg-white'
              : 'text-gray-500 hover:text-gray-700 hover:bg-white/60'
          }`}
        >
          {activeTab === 'analyze' && (
            <>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-500 to-violet-500" />
              <div className="absolute inset-0 bg-gradient-to-b from-primary-50/20 to-transparent" />
            </>
          )}
          <span className="relative z-10 flex items-center justify-center gap-2">
            <span className={`material-symbols-outlined text-base ${activeTab === 'analyze' ? 'opacity-100' : 'opacity-60'}`}>search</span>
            <span>Analyze</span>
          </span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-6 bg-white min-h-[500px]">
        {activeTab === 'extract' && <ExtractTab />}
        {activeTab === 'analyze' && <AnalyzeTab />}
      </div>
    </div>
  );
}

export default App;
