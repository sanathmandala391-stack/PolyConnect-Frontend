import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import api, { apiErrorMessage } from "../api/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import {
  MessageSquare,
  X,
  Send,
  RotateCcw,
  History,
  Copy,
  Check,
  Sparkles,
  Bot,
  User,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  Trash2,
  Database
} from "lucide-react";

export default function StudentAIAssistant() {
  const { user } = useAuth();

  // STRICT ACCESS CONTROL: Only authenticated STUDENT role is allowed
  if (!user || user.role !== "STUDENT") {
    return null;
  }

  const [isOpen, setIsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [errorBanner, setErrorBanner] = useState("");
  const [showPromptBubble, setShowPromptBubble] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const suggestedQuestions = [
    "How much is my attendance?",
    "How many classes must I attend to reach 75%?",
    "Show my latest semester results",
    "What are the attendance condonation rules in C24?",
    "How many backlogs are allowed for promotion to 5th sem?",
    "What is my fee status?",
    "Any new SBTET circulars?",
    "Explain binary search algorithm in C",
  ];

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

  // Load conversation history list when history drawer is opened
  useEffect(() => {
    if (isOpen && showHistory) {
      loadConversations();
    }
  }, [isOpen, showHistory]);

  const loadConversations = async () => {
    try {
      const res = await api.get("/ai/conversations");
      setConversations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to load conversations:", err);
    }
  };

  const selectConversation = async (convId) => {
    try {
      setLoading(true);
      setErrorBanner("");
      const res = await api.get(`/ai/conversations/${convId}`);
      setCurrentConversationId(convId);
      setMessages(Array.isArray(res.data) ? res.data : []);
      setShowHistory(false);
    } catch (err) {
      setErrorBanner(apiErrorMessage(err, "Failed to load conversation history."));
    } finally {
      setLoading(false);
    }
  };

  const startNewConversation = () => {
    setCurrentConversationId(null);
    setMessages([]);
    setErrorBanner("");
    setShowHistory(false);
    inputRef.current?.focus();
  };

  const deleteConversation = async (e, convId) => {
    e.stopPropagation();
    try {
      await api.delete(`/ai/conversations/${convId}`);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (currentConversationId === convId) {
        startNewConversation();
      }
    } catch (err) {
      console.error("Failed to delete conversation:", err);
    }
  };

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || loading) return;

    setErrorBanner("");
    setInputMessage("");

    // Optimistically add user message
    const userMsg = {
      id: Date.now(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      // Direct call to /api/ai/chat
      const res = await api.post("/ai/chat", {
        message: text,
        conversationId: currentConversationId,
      });

      const data = res.data;
      if (data.conversationId) {
        setCurrentConversationId(data.conversationId);
      }

      const assistantMsg = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.response,
        toolsInvoked: data.toolsInvoked || [],
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errMsg = apiErrorMessage(
        err,
        "Failed to retrieve data. Please check your network and try again."
      );
      setErrorBanner(errMsg);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            "⚠️ **Service Notification:** " +
            errMsg +
            "\n\nPlease verify that your login session is active.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (content, index) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <>
      {/* FLOATING ACTION TRIGGER (Bottom-Right Government Widget) */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end pointer-events-auto">
        {/* First-time prompt bubble */}
        {!isOpen && showPromptBubble && (
          <div className="mb-2 bg-white border border-[#2196f3] shadow-lg p-3 rounded-none text-xs text-gray-800 max-w-xs animate-bounce flex items-start gap-2">
            <div className="bg-[#2196f3] text-white p-1 rounded-none shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-[#0b3c5d] font-sans">POLYCONNECT AI Assistant</p>
              <p className="text-[11px] text-gray-600 mt-0.5">
                Check live attendance, results, fees, or ask any diploma doubt!
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowPromptBubble(false);
              }}
              className="text-gray-400 hover:text-gray-600 ml-1"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* The Main Round/Square Action Button */}
        <button
          onClick={() => {
            setIsOpen(!isOpen);
            setShowPromptBubble(false);
          }}
          className={`flex items-center gap-2 px-4 py-3 text-white font-bold text-xs uppercase tracking-wider rounded-none shadow-xl transition-all duration-200 border border-white/20 active:scale-95 ${
            isOpen ? "bg-[#0b3c5d] hover:bg-[#07273d]" : "bg-[#2196f3] hover:bg-[#1976d2]"
          }`}
          style={{ fontFamily: "'Mulish', sans-serif" }}
          aria-label="Toggle POLYCONNECT AI Assistant"
        >
          {isOpen ? (
            <>
              <X className="w-4 h-4" />
              <span>Close Assistant</span>
            </>
          ) : (
            <>
              <Bot className="w-4 h-4 text-white animate-pulse" />
              <span>SBTET AI Assistant</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping ml-1" />
            </>
          )}
        </button>
      </div>

      {/* CHAT WINDOW MODAL / DRAWER */}
      {isOpen && (
        <div
          className="fixed bottom-20 right-5 z-50 w-[95vw] sm:w-[440px] h-[580px] max-h-[85vh] bg-white border border-gray-300 shadow-2xl rounded-none flex flex-col overflow-hidden font-sans"
          style={{ fontFamily: "'Mulish', sans-serif" }}
        >
          {/* HEADER BAR */}
          <div className="bg-[#2196f3] text-white px-4 py-3 flex items-center justify-between shrink-0 border-b border-blue-400">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-white/20 flex items-center justify-center rounded-none border border-white/30">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-wide leading-tight">
                  POLYCONNECT AI Assistant
                </h3>
                <p className="text-[10px] text-blue-100 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 inline-block" />
                  Live SBTET Intelligence &bull; Student: {user.username || user.pin}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowHistory(!showHistory)}
                title="Conversation History"
                className={`p-1.5 hover:bg-white/20 transition-colors ${
                  showHistory ? "bg-white/25 text-white" : "text-white/90"
                }`}
              >
                <History className="w-4 h-4" />
              </button>
              <button
                onClick={startNewConversation}
                title="New Chat"
                className="p-1.5 hover:bg-white/20 text-white/90 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close"
                className="p-1.5 hover:bg-white/20 text-white/90 transition-colors ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ERROR ALERT BANNER */}
          {errorBanner && (
            <div className="bg-red-50 border-b border-red-200 px-3 py-1.5 text-xs text-red-700 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>{errorBanner}</span>
              </div>
              <button onClick={() => setErrorBanner("")} className="text-red-500 hover:text-red-700">
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* CONVERSATION HISTORY SLIDE-OVER */}
          {showHistory && (
            <div className="bg-[#f0f4f8] border-b border-gray-300 p-3 max-h-48 overflow-y-auto space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200 pb-1">
                <span>Past Conversations</span>
                <button
                  onClick={startNewConversation}
                  className="text-[#2196f3] text-[11px] hover:underline flex items-center gap-1"
                >
                  + Start New
                </button>
              </div>

              {conversations.length === 0 ? (
                <p className="text-xs text-gray-500 py-2 text-center">No past conversations recorded yet.</p>
              ) : (
                conversations.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => selectConversation(c.id)}
                    className={`flex items-center justify-between p-2 text-xs bg-white border cursor-pointer hover:border-[#2196f3] transition-colors ${
                      currentConversationId === c.id
                        ? "border-[#2196f3] bg-blue-50/50 font-bold text-[#0b3c5d]"
                        : "border-gray-200 text-gray-700"
                    }`}
                  >
                    <span className="truncate flex-1 mr-2">{c.title || "Academic Chat"}</span>
                    <button
                      onClick={(e) => deleteConversation(e, c.id)}
                      title="Delete"
                      className="text-gray-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MESSAGES SCROLL AREA */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#f8fafc]">
            {/* Initial Welcome & Suggested Questions Card */}
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 p-4 rounded-none shadow-xs">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] bg-[#2196f3] text-white font-bold px-2 py-0.5 rounded-none uppercase">
                      Official Portal AI
                    </span>
                    <span className="text-[11px] text-gray-500 font-mono">
                      PIN: {user.username || user.pin}
                    </span>
                  </div>
                  <h4 className="font-bold text-gray-900 text-sm mb-1">
                    Namaste! Welcome to POLYCONNECT AI Assistant
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    I have direct, verified access to your official Telangana SBTET academic records.
                    Ask me anything about your current attendance, semester marks, fee payments,
                    hall tickets, or diploma engineering concepts!
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-[#2196f3]" />
                    <span>Suggested Quick Queries</span>
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {suggestedQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(q)}
                        className="text-left text-xs bg-white hover:bg-[#e8f4fd] hover:border-[#2196f3] border border-gray-200 p-2.5 text-gray-700 hover:text-[#0b3c5d] transition-all rounded-none flex items-center justify-between group"
                      >
                        <span>{q}</span>
                        <Send className="w-3 h-3 opacity-0 group-hover:opacity-100 text-[#2196f3] transition-opacity shrink-0 ml-1" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Conversation Messages */}
            {messages.map((m, idx) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id || idx}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[90%] text-xs p-3.5 rounded-none shadow-xs ${
                      isUser
                        ? "bg-[#2196f3] text-white"
                        : "bg-white border border-gray-200 text-gray-800"
                    }`}
                  >
                    {/* Assistant Metadata Indicator */}
                    {!isUser && (
                      <div className="flex items-center justify-between border-b border-gray-100 pb-1.5 mb-2 text-[10px] text-gray-500">
                        <span className="font-bold text-[#2196f3] flex items-center gap-1">
                          <Database className="w-3 h-3" />
                          <span>SBTET Verified Response</span>
                        </span>
                        <button
                          onClick={() => handleCopy(m.content, idx)}
                          className="hover:text-gray-800 flex items-center gap-1 text-[10px]"
                          title="Copy Response"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span className="text-emerald-600 font-bold">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Content Rendering */}
                    <div className="prose prose-xs max-w-none text-xs leading-relaxed space-y-1.5">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                        components={{
                          table: ({ ...props }) => (
                            <div className="overflow-x-auto my-2">
                              <table className="border-collapse border border-gray-300 w-full text-[11px]" {...props} />
                            </div>
                          ),
                          th: ({ ...props }) => (
                            <th className="border border-gray-300 bg-[#e8f4fd] p-1.5 text-left font-bold text-[#0b3c5d]" {...props} />
                          ),
                          td: ({ ...props }) => (
                            <td className="border border-gray-300 p-1.5 text-gray-800" {...props} />
                          ),
                          code: ({ inline, ...props }) => (
                            inline ? (
                              <code className="bg-gray-100 text-pink-700 px-1 py-0.5 font-mono text-[11px]" {...props} />
                            ) : (
                              <pre className="bg-slate-900 text-slate-100 p-2 overflow-x-auto my-1 font-mono text-[11px]">
                                <code {...props} />
                              </pre>
                            )
                          ),
                        }}
                      >
                        {m.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex items-center gap-2 p-3 bg-white border border-gray-200 text-xs text-gray-600 rounded-none w-fit animate-pulse">
                <Bot className="w-4 h-4 text-[#2196f3] animate-spin" />
                <span>Retrieving verified records from SBTET database…</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* INPUT BAR */}
          <div className="bg-white border-t border-gray-200 p-3 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about attendance, results, live SBTET circulars, C24 rules…"
                disabled={loading}
                className="flex-1 bg-[#f0f4f8] border border-gray-300 px-3 py-2.5 text-xs text-gray-800 rounded-none focus:outline-none focus:border-[#2196f3] placeholder-gray-400"
              />
              <button
                type="submit"
                disabled={loading || !inputMessage.trim()}
                className="bg-[#2196f3] hover:bg-[#1976d2] disabled:bg-gray-300 text-white p-2.5 rounded-none transition-colors shadow-xs"
                title="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[10px] text-gray-400 mt-1.5 px-0.5">
              <span>Verified Government Portal AI &bull; Strict Student Isolation &bull; Live SBTET Sync</span>
              <span>SBTET C24/C21</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
