import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  X,
  Minimize2,
  Maximize2,
  Bot,
  User,
  Trash2,
  Volume2,
  VolumeX,
  ArrowRight,
  HelpCircle,
  Shield,
  Layers,
  Satellite,
  Compass,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';
import { DrishtiAPI } from '../services/api';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  provider?: string;
}

interface AIChatbotProps {
  isOpen: boolean;
  onToggle: () => void;
  onNavigateTab?: (tabId: string) => void;
}

const STARTER_PROMPTS = [
  {
    icon: '🌧️',
    label: 'How does the Weather Radar work?',
    prompt: 'How does the real-time Doppler Weather Radar work in DRISHTI, and how do I use it on the map?'
  },
  {
    icon: '🚨',
    label: 'How do I broadcast a CAP alert?',
    prompt: 'How do I broadcast an OASIS-CAP alert and how does DRISHTI include the nearest safe shelter for citizens?'
  },
  {
    icon: '🛰️',
    label: 'Explain Sentinel-1 SAR flood mapping',
    prompt: 'Explain how Sentinel-1 SAR radar detects flood inundation through cloud cover and what the backscatter threshold means.'
  },
  {
    icon: '🛣️',
    label: 'How does Safe Evacuation Routing work?',
    prompt: 'How does the Safe Evacuation Router calculate routes and avoid submerged chokepoints like Sonapur bridge?'
  },
  {
    icon: '📡',
    label: 'What is IoT Sensor Trust & Anomaly filter?',
    prompt: 'What is the IoT Sensor Trust module, and how does DRISHTI detect faulty or compromised river sensors using Z-scores?'
  },
  {
    icon: '⚡',
    label: 'What is the Tactical Resource Optimizer?',
    prompt: 'How does the Tactical Optimizer use MILP to dispatch rescue motorboats and NDRF teams to high-risk zones?'
  }
];

export const AIChatbot: React.FC<AIChatbotProps> = ({
  isOpen,
  onToggle,
  onNavigateTab
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `### 👋 Welcome to DRISHTI AI Copilot!
I am your tactical emergency decision-support assistant for the **NER-EOC Shillong Hub** (covering the 8 North Eastern states).

Ask me anything about:
- 🌧️ **Live Doppler Weather Radar** overlays & precipitation intensity
- 🚨 **OASIS-CAP Alert Dissemination** & nearest safe shelter matching
- 🛰️ **Sentinel-1 SAR Satellite** cloud-penetrating flood mapping
- 🛣️ **A* Terrain-Weighted Safe Evacuation** routes around flooded bottlenecks
- 📡 **IoT River Gauge Trust** & spatial anomaly filtering
- ⚡ **Tactical Optimizer** (MILP resource allocation)`,
      timestamp: 'Just now',
      provider: 'DRISHTI Autonomous Copilot'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  // Audio Speech Synthesis
  const speakText = (text: string) => {
    if (!isAudioEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      // Strip markdown symbols for clean speech
      const clean = text
        .replace(/###|##|#|\*\*|\*|`|\[.*?\]\(.*?\)/g, '')
        .replace(/- /g, '')
        .trim();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Audio speech synthesis not supported or blocked
    }
  };

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Build history for backend Gemini API
      const historyPayload = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({
          role: m.role,
          text: m.text
        }));

      const res = await DrishtiAPI.sendChatMessage(query, historyPayload);

      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'model',
        text: res.reply,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        provider: res.provider || 'Gemini 3.8 Flash'
      };

      setMessages((prev) => [...prev, aiMessage]);
      speakText(res.reply);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'model',
        text: `⚠️ **Unable to reach chat service:** ${err.message || 'Please check connection.'}. Local system telemetry and GIS layers remain fully operational.`,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        provider: 'System Notice'
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'model',
        text: 'Chat history cleared. How can I assist you with DRISHTI emergency intelligence today?',
        timestamp: 'Just now',
        provider: 'DRISHTI Copilot'
      }
    ]);
  };

  // Helper to format text with light markdown styling
  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('### ')) {
        return (
          <h4 key={idx} className="font-bold text-white text-sm mt-2 mb-1 flex items-center gap-1.5 text-cyan-300">
            {line.replace('### ', '')}
          </h4>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h3 key={idx} className="font-bold text-white text-base mt-2 mb-1 text-blue-400">
            {line.replace('## ', '')}
          </h3>
        );
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const itemText = line.substring(2);
        return (
          <li key={idx} className="ml-4 list-disc text-neutral-300 my-0.5 leading-relaxed">
            {parseInlineStyles(itemText)}
          </li>
        );
      }
      if (!line.trim()) {
        return <div key={idx} className="h-1.5" />;
      }
      return (
        <p key={idx} className="text-neutral-300 leading-relaxed my-0.5">
          {parseInlineStyles(line)}
        </p>
      );
    });
  };

  const parseInlineStyles = (content: string) => {
    // Basic bold **text** and code `code` replacement
    const parts = content.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="text-white font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={i} className="bg-neutral-800 text-cyan-300 px-1 py-0.5 rounded text-[11px] font-mono">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <>
      {/* Floating Launcher Button */}
      <button
        onClick={onToggle}
        aria-label="Open DRISHTI AI Copilot"
        className={`fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-2.5 rounded-full shadow-2xl transition-all duration-300 border font-mono text-xs font-bold uppercase tracking-wider ${
          isOpen
            ? 'bg-neutral-900 text-neutral-400 border-neutral-700 hover:text-white'
            : 'bg-gradient-to-r from-blue-600 via-cyan-600 to-indigo-600 text-white border-cyan-400/50 hover:shadow-cyan-500/30 hover:scale-105 animate-pulse'
        }`}
      >
        <div className="relative">
          <Sparkles className="w-4 h-4 text-white" />
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400"></span>
        </div>
        <span className="hidden sm:inline">AI Copilot</span>
      </button>

      {/* Floating Chat Modal Panel */}
      {isOpen && (
        <div
          className={`fixed bottom-20 right-5 z-50 bg-[#0c0d10] border border-neutral-800 rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ${
            isExpanded
              ? 'w-[92vw] sm:w-[680px] h-[78vh] max-h-[720px]'
              : 'w-[92vw] sm:w-[440px] h-[65vh] max-h-[580px]'
          }`}
        >
          {/* Header */}
          <div className="p-3.5 bg-neutral-900/90 border-b border-neutral-800 flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-cyan-400 shadow-inner">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">
                    DRISHTI AI Copilot
                  </h3>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono">
                    ONLINE
                  </span>
                </div>
                <p className="text-[10px] text-neutral-400 font-mono">
                  Gemini 3.8 Flash • NER-EOC Hub Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Text-to-Speech Toggle */}
              <button
                onClick={() => {
                  if (isAudioEnabled && typeof window !== 'undefined' && window.speechSynthesis) {
                    window.speechSynthesis.cancel();
                  }
                  setIsAudioEnabled(!isAudioEnabled);
                }}
                title={isAudioEnabled ? 'Mute spoken audio' : 'Enable voice read-aloud'}
                className={`p-1.5 rounded transition-colors ${
                  isAudioEnabled ? 'text-cyan-400 bg-cyan-500/10' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {isAudioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {/* Clear Chat */}
              <button
                onClick={handleClear}
                title="Clear conversation"
                className="p-1.5 rounded text-neutral-400 hover:text-white transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              {/* Maximize / Minimize Window */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? 'Compact view' : 'Expand view'}
                className="p-1.5 rounded text-neutral-400 hover:text-white transition-colors"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              {/* Close */}
              <button
                onClick={onToggle}
                title="Close chat"
                className="p-1.5 rounded text-neutral-400 hover:text-white transition-colors ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Jump Bar */}
          {onNavigateTab && (
            <div className="px-3 py-1.5 bg-[#08090b] border-b border-neutral-800/80 flex items-center gap-1.5 overflow-x-auto text-[10px] font-mono text-neutral-400">
              <span className="text-neutral-500 uppercase tracking-wider shrink-0">Quick Jump:</span>
              <button
                onClick={() => onNavigateTab('command_center')}
                className="hover:text-cyan-300 hover:bg-neutral-800 px-1.5 py-0.5 rounded transition-colors whitespace-nowrap"
              >
                GIS Map
              </button>
              <span>•</span>
              <button
                onClick={() => onNavigateTab('satellite_sar')}
                className="hover:text-cyan-300 hover:bg-neutral-800 px-1.5 py-0.5 rounded transition-colors whitespace-nowrap"
              >
                SAR Lab
              </button>
              <span>•</span>
              <button
                onClick={() => onNavigateTab('evac_router')}
                className="hover:text-cyan-300 hover:bg-neutral-800 px-1.5 py-0.5 rounded transition-colors whitespace-nowrap"
              >
                Evac Router
              </button>
              <span>•</span>
              <button
                onClick={() => onNavigateTab('sensor_anomaly')}
                className="hover:text-cyan-300 hover:bg-neutral-800 px-1.5 py-0.5 rounded transition-colors whitespace-nowrap"
              >
                IoT Trust
              </button>
              <span>•</span>
              <button
                onClick={() => onNavigateTab('resource_solver')}
                className="hover:text-cyan-300 hover:bg-neutral-800 px-1.5 py-0.5 rounded transition-colors whitespace-nowrap"
              >
                Tactical MILP
              </button>
            </div>
          )}

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs font-sans">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-6 h-6 rounded bg-gradient-to-br from-blue-600 to-cyan-700 flex items-center justify-center shrink-0 mt-0.5 shadow-md">
                      <Sparkles className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs shadow-md ${
                      isUser
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-neutral-900/90 border border-neutral-800 rounded-bl-none text-neutral-200'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <div className="space-y-1">
                        {renderFormattedText(msg.text)}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 mt-1.5 pt-1 border-t border-neutral-800/40 text-[9px] font-mono text-neutral-400">
                      <span>{msg.timestamp}</span>
                      <div className="flex items-center gap-1.5">
                        {!isUser && msg.provider && (
                          <span className="text-cyan-400/80">{msg.provider}</span>
                        )}
                        {!isUser && (
                          <button
                            onClick={() => handleCopy(msg.id, msg.text)}
                            title="Copy response"
                            className="text-neutral-500 hover:text-neutral-300 ml-1"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {isUser && (
                    <div className="w-6 h-6 rounded bg-neutral-800 border border-neutral-700 flex items-center justify-center shrink-0 mt-0.5 text-neutral-300">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-2.5 items-start">
                <div className="w-6 h-6 rounded bg-gradient-to-br from-blue-600 to-cyan-700 flex items-center justify-center shrink-0 mt-0.5 shadow-md">
                  <Sparkles className="w-3.5 h-3.5 text-white animate-spin" />
                </div>
                <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl rounded-bl-none px-3.5 py-2.5 text-neutral-400 flex items-center gap-2 font-mono text-xs">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                  <span>DRISHTI AI analyzing question & telemetry...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Starter Suggestions Chips */}
          {messages.length <= 2 && !isLoading && (
            <div className="p-2.5 bg-[#090a0d] border-t border-neutral-800/80">
              <p className="text-[10px] font-mono text-neutral-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                <HelpCircle className="w-3 h-3 text-cyan-400" />
                Suggested Questions:
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {STARTER_PROMPTS.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(chip.prompt)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-cyan-500/40 text-neutral-300 text-[11px] transition-colors text-left"
                  >
                    <span>{chip.icon}</span>
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-neutral-900 border-t border-neutral-800 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask DRISHTI AI about weather radar, SAR flood, evacuation, CAP alerts..."
              disabled={isLoading}
              className="flex-1 bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/70 focus:ring-1 focus:ring-cyan-500/40 font-sans"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-800 disabled:text-neutral-600 text-white font-mono text-xs font-bold transition-colors flex items-center gap-1 shadow-md"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
};
