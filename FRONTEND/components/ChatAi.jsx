"use client";

import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "@/utils/axiosClient";
import { Send, User, Sparkles, X, AlertTriangle, RefreshCw } from "lucide-react";

export default function ChatAi({ problem, code, language, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "model",
      parts: [
        {
          text: `Welcome to PREPLIX AI! Ask me for hints, approach breakdowns, complexity analysis, or debugging help on "${problem?.title || "this problem"}".`,
        },
      ],
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, setValue, reset } = useForm();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (textToSend) => {
    if (isLoading || !textToSend.trim()) return;

    const userMessage = { role: "user", parts: [{ text: textToSend }] };
    const currentMessages = [...messages, userMessage];

    setMessages(currentMessages);
    setIsLoading(true);

    try {
      const response = await axiosClient.post("/ai/chat", {
        messages: currentMessages,
        title: problem?.title || "",
        description: problem?.description || "",
        testCases: JSON.stringify(problem?.visibleTestCases || []),
        startCode:
          problem?.startCode?.map((s) => `${s.language}:\n${s.initialCode}`).join("\n\n") || "",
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
      const backendError =
        error.response?.data?.message || error.message || "Unknown error occurred";
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          parts: [{ text: `AI Assistant Error: ${backendError}` }],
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
          <div
            key={index}
            className="my-3 rounded-lg border overflow-hidden font-mono text-xs"
            style={{
              backgroundColor: "var(--bg-inset)",
              borderColor: "var(--border)",
            }}
          >
            {lang && (
              <div
                className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider border-b flex items-center justify-between"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                <span>{lang}</span>
              </div>
            )}
            <pre className="p-3 overflow-x-auto leading-relaxed" style={{ color: "var(--text-primary)" }}>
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
              return (
                <strong key={subIdx} className="font-semibold" style={{ color: "var(--text-primary)" }}>
                  {sub.slice(2, -2)}
                </strong>
              );
            }
            if (sub.startsWith("`") && sub.endsWith("`")) {
              return (
                <code
                  key={subIdx}
                  className="px-1.5 py-0.5 rounded font-mono text-[11px] border"
                  style={{
                    backgroundColor: "var(--bg-inset)",
                    borderColor: "var(--border)",
                    color: "var(--accent-text)",
                  }}
                >
                  {sub.slice(1, -1)}
                </code>
              );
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
    <div
      className="h-full flex flex-col"
      style={{ backgroundColor: "var(--bg-surface)", color: "var(--text-primary)" }}
    >
      {/* Header */}
      <div
        className="h-12 flex items-center justify-between px-4 border-b shrink-0"
        style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center border"
            style={{
              backgroundColor: "var(--accent-soft)",
              borderColor: "var(--accent-border)",
              color: "var(--accent-text)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <h2 className="text-xs font-bold tracking-wider uppercase" style={{ color: "var(--text-primary)" }}>
            PREPLIX AI
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-md transition-colors cursor-pointer"
          style={{ color: "var(--text-muted)" }}
          aria-label="Close AI Assistant"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          const isFirstMessage = index === 0;

          return (
            <div key={index} className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
              {!isUser && (
                <div
                  className="w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    borderColor: "var(--accent-border)",
                    color: "var(--accent-text)",
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
              )}

              <div className="max-w-[85%] flex flex-col">
                <div
                  className={`p-3.5 rounded-xl text-xs border leading-relaxed ${
                    isUser ? "rounded-tr-sm" : "rounded-tl-sm"
                  }`}
                  style={
                    isUser
                      ? {
                          backgroundColor: "var(--accent)",
                          borderColor: "var(--accent)",
                          color: "#FFFFFF",
                        }
                      : {
                          backgroundColor: "var(--bg-card)",
                          borderColor: "var(--border)",
                          color: "var(--text-secondary)",
                        }
                  }
                >
                  {isFirstMessage ? (
                    <div className="space-y-2.5">
                      <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                        Welcome to PREPLIX AI
                      </p>
                      <p>
                        I can help you work through{" "}
                        <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                          &quot;{problem?.title || "this problem"}&quot;
                        </span>
                        :
                      </p>
                      <ul className="space-y-1.5 pl-1 list-disc list-inside">
                        <li>Step-by-step hints without spoiling the code</li>
                        <li>Time &amp; space complexity optimization advice</li>
                        <li>Edge cases and debugging support</li>
                      </ul>
                    </div>
                  ) : (
                    renderMessageText(msg.parts[0].text)
                  )}
                </div>
              </div>

              {isUser && (
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }}
                >
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-2.5 justify-start items-center">
            <div
              className="w-7 h-7 rounded-lg border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent-border)",
                color: "var(--accent-text)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div
              className="px-3.5 py-2 rounded-xl border text-xs flex items-center gap-2"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ color: "var(--accent-text)" }} />
              <span>Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Section */}
      <div
        className="p-3.5 border-t shrink-0 space-y-2.5"
        style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "Hint", type: "hint" },
            { label: "Explain approach", type: "solution" },
            { label: "Optimize", type: "optimization" },
            { label: "Edge cases", type: "edge" },
            { label: "Debug my code", type: "fix" },
          ].map((btn) => (
            <button
              key={btn.type}
              onClick={() => handleQuickAction(btn.type)}
              disabled={isLoading}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer disabled:opacity-40"
              style={{
                backgroundColor: "var(--bg-inset)",
                borderColor: "var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <div className="relative flex items-center">
            <textarea
              placeholder="Ask a question... (Enter to send)"
              rows={1}
              className="w-full pl-3 pr-10 py-2.5 text-xs resize-none max-h-24 tuf-input"
              style={{ scrollbarWidth: "none" }}
              onKeyDown={handleKeyDown}
              {...register("message", { required: true, minLength: 2 })}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="absolute right-2 p-1.5 rounded-md flex items-center justify-center btn-primary cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
            <AlertTriangle className="w-3 h-3 shrink-0" style={{ color: "var(--accent-text)" }} />
            <span>Try solving on your own first before asking for solutions.</span>
          </div>
        </form>
      </div>
    </div>
  );
}
