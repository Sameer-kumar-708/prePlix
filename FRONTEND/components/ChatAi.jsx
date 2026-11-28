"use client";
import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "@/utils/axiosClient";
import { Send, User, Bot, Sparkles, X, Terminal, AlertTriangle, RefreshCw } from "lucide-react";

// Theme / Palette matches LeetCode workspace
const C = {
  primary: "#10B981",
  secondary: "#06B6D4",
  accent: "#8B5CF6",
  bgHeader: "rgba(13,17,32,0.95)",
  border: "rgba(240,244,255,0.07)",
  muted: "rgba(240,244,255,0.45)",
  text: "#F0F4FF",
};

function ChatAi({ problem, code, language, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "model",
      parts: [
        {
          text: `👋 Welcome to CODEX AI!\nI'm here to help you with "${problem?.title || 'this problem'}".`
        }
      ],
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (textToSend) => {
    if (isLoading || !textToSend.trim()) return;

    const userMessage = { role: "user", parts: [{ text: textToSend }] };
    const currentMessages = [...messages, userMessage];

    // Add user message immediately
    setMessages(currentMessages);
    setIsLoading(true);

    try {
      const response = await axiosClient.post("/ai/chat", {
        messages: currentMessages,
        title: problem?.title || "",
        description: problem?.description || "",
        testCases: JSON.stringify(problem?.visibleTestCases || []),
        startCode: problem?.startCode?.map(s => `${s.language}:\n${s.initialCode}`).join("\n\n") || "",
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          parts: [{ text: response.data.message }],
        },
      ]);
    } catch (error) {
      console.warn("AI API Error:", error?.message || error);
      const backendError = error.response?.data?.message || error.message || "Unknown error occurred";
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          parts: [{ text: `⚠️ AI Assistant Error: ${backendError}` }],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = (data) => {
    sendMessage(data.message);
    reset();
  };

  const handleQuickAction = (actionType) => {
    let prompt = "";
    switch (actionType) {
      case "hint":
        prompt = "Give me a hint for this problem.";
        break;
      case "solution":
        prompt = "Explain the solution approach for this problem.";
        break;
      case "optimization":
        prompt = "How can I optimize my solution for this problem?";
        break;
      case "edge":
        prompt = "What are the common edge cases or constraints I should watch out for?";
        break;
      case "fix":
        if (code) {
          prompt = `Here is my current ${language || "C++"} code. Please help me review, debug, and fix any issues in it without breaking anything:\n\n\`\`\`${language || "cpp"}\n${code}\n\`\`\``;
        } else {
          prompt = "Please review my code and help me fix any bugs in it.";
        }
        break;
      default:
        return;
    }
    sendMessage(prompt);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      // Trigger submission manually
      const val = e.target.value;
      if (val && val.trim().length >= 2) {
        sendMessage(val);
        setValue("message", "");
      }
    }
  };

  const renderMessageText = (text) => {
    if (!text) return "";
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith("```")) {
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        const lang = match ? match[1] : "";
        const codeText = match ? match[2] : part.slice(3, -3);
        return (
          <div key={index} className="my-3.5 rounded-xl border border-white/10 bg-black/50 overflow-hidden font-mono text-xs shadow-inner">
            {lang && (
              <div className="bg-white/5 px-3 py-1.5 text-[10px] text-gray-400 font-bold uppercase tracking-wider border-b border-white/5 flex items-center justify-between">
                <span>{lang}</span>
                <span className="text-[8px] text-emerald-400 bg-emerald-500/10 px-1 py-0.5 rounded">Auto-Format</span>
              </div>
            )}
            <pre className="p-3.5 overflow-x-auto text-cyan-300 leading-relaxed">
              <code>{codeText.trim()}</code>
            </pre>
          </div>
        );
      }

      const subParts = part.split(/(\*\*.*?\*\*|`.*?`|\n)/g);
      return (
        <span key={index} className="leading-relaxed">
          {subParts.map((sub, subIdx) => {
            if (sub.startsWith("**") && sub.endsWith("**")) {
              return <strong key={subIdx} className="text-white font-bold">{sub.slice(2, -2)}</strong>;
            }
            if (sub.startsWith("`") && sub.endsWith("`")) {
              return <code key={subIdx} className="bg-black/40 px-1.5 py-0.5 rounded text-emerald-300 font-mono text-xs border border-white/5">{sub.slice(1, -1)}</code>;
            }
            if (sub === "\n") {
              return <br key={subIdx} />;
            }
            return sub;
          })}
        </span>
      );
    });
  };

  return (
    <div className="h-full flex flex-col bg-[#0D1120] text-gray-100 relative">

      {/* Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b shrink-0" style={{ background: C.bgHeader, borderColor: C.border }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.1)]">
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h2 className="text-xs font-bold tracking-wider uppercase text-white flex items-center gap-1.5">
              CODEX AI
            </h2>

          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ scrollbarWidth: "thin" }}>

        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          const isFirstMessage = index === 0;

          return (
            <div key={index} className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
              {!isUser && (
                <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <Sparkles className="w-4.5 h-4.5 text-amber-400" />
                </div>
              )}

              <div className="max-w-[85%] flex flex-col">
                <div
                  className={`p-3.5 rounded-2xl text-xs font-medium border leading-relaxed ${isUser
                    ? "bg-gradient-to-br from-indigo-600 to-blue-600 text-white border-indigo-500 shadow-md rounded-tr-none"
                    : "bg-white/[0.02] border-white/5 text-gray-200 rounded-tl-none"
                    }`}
                >
                  {isFirstMessage ? (
                    <div className="space-y-3.5">
                      <p className="font-semibold text-white">👋 Welcome to CODEX AI!</p>
                      <p className="text-gray-300">I'm here to help you solve <span className="text-white font-bold">"{problem?.title || 'this problem'}"</span>. Here's what I can do:</p>
                      <ul className="space-y-2 text-gray-300 pl-1">
                        <li className="flex items-start gap-2">
                          <span className="text-amber-400 mt-0.5">💡</span>
                          <span><strong>Hints</strong> - Step-by-step guidance to solve the problem</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-cyan-400 mt-0.5">📖</span>
                          <span><strong>Algorithm Explanations</strong> - Detailed breakdown of approaches</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-emerald-400 mt-0.5">💻</span>
                          <span><strong>Code Examples</strong> - Sample implementations in different languages</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-purple-400 mt-0.5">⚡</span>
                          <span><strong>Optimization Tips</strong> - Performance and complexity advice</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-red-400 mt-0.5">🔍</span>
                          <span><strong>Edge Cases</strong> - Critical scenarios to keep in mind</span>
                        </li>
                      </ul>
                      <p className="text-gray-400 text-[10px] italic">Feel free to ask me anything or click one of the quick actions below to get started!</p>
                    </div>
                  ) : (
                    renderMessageText(msg.parts[0].text)
                  )}
                </div>
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 justify-start items-center">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 animate-pulse">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/[0.02] border border-white/5 text-xs text-gray-400 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
              <span>CODEX AI is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input section */}
      <div className="p-4 border-t bg-[#090D1A] shrink-0" style={{ borderColor: C.border }}>

        {/* Quick action chips */}
        <div className="flex flex-wrap gap-1.5 mb-3.5">
          {[
            { label: "Give me a hint", type: "hint" },
            { label: "Explain the solution", type: "solution" },
            { label: "Optimization tips", type: "optimization" },
            { label: "Edge cases", type: "edge" },
            { label: "Fix issue in my code", type: "fix" }
          ].map((btn) => (
            <button
              key={btn.type}
              onClick={() => handleQuickAction(btn.type)}
              disabled={isLoading}
              className="px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all duration-200 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-gray-300 hover:text-white hover:scale-[1.02] disabled:opacity-40 disabled:scale-100"
            >
              {btn.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <div className="relative flex items-center">
            <textarea
              placeholder="Ask your question... (Shift+Enter for new line)"
              rows={1}
              className="w-full bg-black/40 text-xs text-white placeholder-gray-500 rounded-xl border border-white/10 pl-3 pr-10 py-3 focus:outline-none focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/40 resize-none max-h-24 font-medium"
              style={{ scrollbarWidth: "none" }}
              onKeyDown={handleKeyDown}
              {...register("message", { required: true, minLength: 2 })}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="absolute right-2 p-1.5 rounded-lg bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 transition-all border border-amber-500/20 hover:border-amber-500/30 flex items-center justify-center disabled:opacity-40"
            >
              <Send size={12} className="stroke-[2.5]" />
            </button>
          </div>

          <div className="flex items-center gap-1 px-1 text-[9px] text-gray-500 font-medium">
            <AlertTriangle size={10} className="text-amber-500/60" />
            <span>Tip: Try solving it yourself first, then ask for help when stuck!</span>
          </div>
        </form>
      </div>

    </div>
  );
}

export default ChatAi;
