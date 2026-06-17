"use client";

import { useState } from "react";
import { askAssistant } from "@/app/actions/ai";

export default function AIPage() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<{role: 'user'|'assistant', text: string}[]>([
    { role: 'assistant', text: 'नमस्कार! मैं आपका न्यूज़प्रेस AI असिस्टेंट हूँ। मैं अनुवाद, हेडलाइन बनाने, या खबरों के शोध में आपकी कैसे मदद कर सकता हूँ?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    const userMessage = prompt;
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setPrompt("");
    setIsLoading(true);

    const res = await askAssistant(userMessage);
    
    if (res.success && res.text) {
      setMessages(prev => [...prev, { role: 'assistant', text: res.text as string }]);
    } else if (res.error) {
      setMessages(prev => [...prev, { role: 'assistant', text: `Error: ${res.error}` }]);
    }
    
    setIsLoading(false);
  };

  return (
    <main className="pt-[calc(theme(spacing.toolbar-height)+theme(spacing.canvas-margin))] md:pl-[calc(theme(spacing.sidebar-width)+theme(spacing.canvas-margin))] pr-canvas-margin pb-[calc(32px+theme(spacing.canvas-margin))] h-screen flex flex-col">
      <div className="mb-4 shrink-0">
        <h2 className="text-3xl font-bold font-serif tracking-tight text-primary">AI Assistant</h2>
        <p className="text-muted-foreground mt-1 font-sans">
          Your global newsroom copilot for translation, brainstorming, and editing.
        </p>
      </div>

      <div className="flex-1 bg-surface border border-outline-variant rounded-lg shadow-sm flex flex-col overflow-hidden">
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-surface-container-lowest">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] p-4 rounded-xl ${msg.role === 'user' ? 'bg-secondary text-on-secondary rounded-tr-none' : 'bg-surface-container border border-outline-variant text-on-surface rounded-tl-none'}`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[75%] p-4 rounded-xl bg-surface-container border border-outline-variant text-on-surface rounded-tl-none">
                <span className="animate-pulse">Thinking...</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-surface border-t border-outline-variant shrink-0">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input 
              type="text" 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask the assistant..." 
              className="flex-1 p-3 border border-outline-variant rounded bg-surface focus:outline-none focus:border-secondary transition-colors"
              disabled={isLoading}
            />
            <button 
              type="submit" 
              disabled={isLoading || !prompt.trim()}
              className="px-6 py-3 bg-primary text-on-primary rounded font-bold hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <span className="material-symbols-outlined">send</span>
              Send
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
