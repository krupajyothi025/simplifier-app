'use client';
import { useState } from 'react';

export default function Home() {
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasSimplifiedOnce, setHasSimplifiedOnce] = useState(false);

  const handleSimplify = async (isFurther = false) => {
    if (!topic.trim()) return;
    setLoading(true);
    setResult(''); // Clear previous results
    
    try {
      const res = await fetch('/api/simplify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, isFurther }),
      });
      
      const data = await res.json();
      
      if (res.ok && data.text) {
        setResult(data.text);
        if (!isFurther) setHasSimplifiedOnce(true);
      } else {
        // This will print the exact error message from the backend
        setResult(`🚨 Server Error: ${data.error || 'Unknown error occurred.'}`);
      }
    } catch (err) {
      setResult("🚨 Failed to connect. Is your terminal server running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-800">
      <div className="w-full max-w-2xl text-center space-y-8">
        
        <h1 className="text-4xl font-extrabold text-slate-900 sm:text-5xl">
          {"Explain Like I'm 5 🧸"}
        </h1>
        
        <p className="text-slate-500 text-lg">
          {"Drop any complex academic topic below."}
        </p>

        <div className="shadow-md rounded-2xl bg-white border border-slate-200 p-2 flex items-center">
          <input
            type="text"
            className="w-full px-4 py-4 text-xl bg-transparent outline-none placeholder-slate-400"
            placeholder="Type a topic (e.g., Quantum Computing, Inflation)..."
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              if(hasSimplifiedOnce) { setHasSimplifiedOnce(false); setResult(''); }
            }}
            disabled={loading}
          />
          <button
            onClick={() => handleSimplify(false)}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-4 rounded-xl transition disabled:opacity-50"
          >
            {loading && !hasSimplifiedOnce ? 'Thinking...' : 'Simplify'}
          </button>
        </div>

        {result && (
          <div className="p-6 bg-white border border-slate-200 rounded-2xl text-left shadow-sm space-y-4">
            <h2 className="text-xs uppercase font-bold tracking-wider text-indigo-600">The Explanation</h2>
            <p className="text-slate-700 text-lg whitespace-pre-wrap">{result}</p>
            {hasSimplifiedOnce && (
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => handleSimplify(true)}
                  disabled={loading}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold px-4 py-2 rounded-lg transition"
                >
                  {loading ? 'Making it easier...' : "Still don't understand? Simplify Further"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}