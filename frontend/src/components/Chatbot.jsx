import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { streamChat } from "@/lib/api";

const SUGGESTED = [
  "How often should I groom a long-haired cat?",
  "Best toys for a high-energy puppy?",
  "Senior dog nutrition tips",
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello — I'm your HappyTail Co. Concierge. Ask me anything about caring for your companion." },
  ]);
  const [streaming, setStreaming] = useState(false);
  const sessionId = useRef("sess-" + Math.random().toString(36).slice(2));
  const scrollRef = useRef();

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open]);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || streaming) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: msg }, { role: "assistant", content: "" }]);
    setStreaming(true);

    await streamChat(
      sessionId.current,
      msg,
      (delta) => {
        setMessages((m) => {
          const next = [...m];
          next[next.length - 1] = { role: "assistant", content: next[next.length - 1].content + delta };
          return next;
        });
      },
      () => setStreaming(false),
      () => setStreaming(false)
    );
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-24 right-6 z-40 h-14 w-14 rounded-full btn-primary shadow-2xl flex items-center justify-center hover:scale-105 transition-transform"
        data-testid="chatbot-toggle"
        aria-label="Open HappyTail Concierge"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      <div
        className={`fixed bottom-44 right-6 z-40 w-[92vw] sm:w-[400px] h-[560px] glass shadow-2xl rounded-lg flex flex-col transition-all duration-300 origin-bottom-right ${
          open ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none"
        }`}
        data-testid="chatbot-window"
        style={{ background: "var(--bg)" }}
      >
        <div className="p-5 border-b border-[var(--border)]">
          <div className="label-eyebrow">AI Concierge</div>
          <h3 className="font-serif text-xl mt-1">Pet care, on call</h3>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-auto p-5 space-y-4 no-scrollbar">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "btn-primary rounded-l-2xl rounded-tr-2xl"
                    : "bg-[var(--surface)] rounded-r-2xl rounded-tl-2xl"
                }`}
                data-testid={`chat-msg-${i}`}
              >
                {m.content || (streaming && i === messages.length - 1 ? "…" : "")}
              </div>
            </div>
          ))}
          {messages.length <= 1 && (
            <div className="pt-2 space-y-2">
              {SUGGESTED.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="block w-full text-left text-xs px-3 py-2 border border-[var(--border)] hover:bg-[var(--surface)] transition"
                  data-testid={`chat-suggest-${q.slice(0, 8)}`}
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); send(); }}
          className="p-4 border-t border-[var(--border)] flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about grooming, food, behavior…"
            className="flat flex-1 !py-2"
            data-testid="chat-input"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            className="btn-primary h-10 w-10 flex items-center justify-center disabled:opacity-40"
            data-testid="chat-send-btn"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </>
  );
}
