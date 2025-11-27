import { useState } from 'react';

import ExtractTab from './components/ExtractTab';
import AnalyzeTab from './components/AnalyzeTab';

function App() {
  const [activeTab, setActiveTab] = useState<'extract' | 'analyze'>('extract');

  return (
    <div className="w-[450px] min-h-[500px] bg-white">
      {/* Header */}
      <header className="bg-gradient-to-br from-primary-500 to-purple-600 text-white p-5 text-center">
        <h1 className="text-2xl font-semibold mb-1">Re:Mark</h1>
        <p className="text-xs opacity-90">Extract & Analyze Web Pages</p>
      </header>

      {/* Tabs */}
      <div className="flex border-b-2 border-gray-200 bg-white">
        <button
          onClick={() => setActiveTab('extract')}
          className={`flex-1 py-3 px-4 text-sm font-medium transition-colors border-b-2 ${
            activeTab === 'extract'
              ? 'text-primary-500 border-primary-500'
              : 'text-gray-600 border-transparent hover:bg-gray-50'
          }`}
        >
          Extract
        </button>
        <button
          onClick={() => setActiveTab('analyze')}
          className={`flex-1 py-3 px-4 text-sm font-medium transition-colors border-b-2 ${
            activeTab === 'analyze'
              ? 'text-primary-500 border-primary-500'
              : 'text-gray-600 border-transparent hover:bg-gray-50'
          }`}
        >
          Analyze
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-5">
        {activeTab === 'extract' && <ExtractTab />}
        {activeTab === 'analyze' && <AnalyzeTab />}
      </div>
    </div>
  );
}

export default App;
