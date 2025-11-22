"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles } from "lucide-react";
import { MessageBubble } from "./MessageBubble";
import { StockAnalysis } from "./StockAnalysis";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  stockCode?: string;
  hasStockAnalysis?: boolean;
}

const initialMessages: Message[] = [
  {
    id: "1",
    role: "assistant",
    content:
      "Halo! 👋 Saya StockAI Assistant. Saya siap membantu Anda menganalisa saham.\n\nKetik kode saham yang ingin Anda analisa (contoh: BBCA, BBRI, TLKM, ASII, UNVR) atau tanyakan tentang:\n\n• Analisa teknikal saham\n• Fundamental perusahaan\n• Rekomendasi trading\n• Tren pasar\n\nSilakan ketik kode saham atau pertanyaan Anda!",
    timestamp: new Date(),
  },
];

// UBAH INI: Gunakan Next.js API route, bukan langsung ke FastAPI
const API_BASE_URL = "/api";

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const detectStockCode = (text: string): string | null => {
    const stockCodePattern = /\b[A-Z]{4}\b/;
    const match = text.toUpperCase().match(stockCodePattern);
    return match ? match[0] : null;
  };

  const analyzeStock = async (inputText: string): Promise<any> => {
    try {
      console.log("Sending request to:", `${API_BASE_URL}/analyze-stock`);
      console.log("Request payload:", { input_text: inputText });

      // UBAH INI: Panggil Next.js API route
      const response = await fetch(`${API_BASE_URL}/analyze-stock`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ input_text: inputText }),
      });

      console.log("Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(
          `HTTP error! status: ${response.status}, message: ${errorText}`
        );
      }

      const data = await response.json();
      console.log("Response data:", data);
      return data;
    } catch (error) {
      console.error("Error analyzing stock:", error);
      throw error;
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    const stockCode = detectStockCode(inputValue);

    try {
      let responseContent = "";
      let hasStockAnalysis = false;

      // Panggil API melalui Next.js route
      const apiResponse = await analyzeStock(inputValue);
      console.log("API Response:", apiResponse);

      if (stockCode) {
        // Jika ada kode saham, tampilkan analisa khusus
        // PERBAIKAN: Gunakan apiResponse.data bukan apiResponse.analysis
        responseContent =
          apiResponse.data ||
          apiResponse.analysis ||
          `Analisa untuk saham ${stockCode} sedang diproses...`;
        hasStockAnalysis = true;
      } else {
        // Jika tidak ada kode saham, gunakan response biasa
        responseContent =
          apiResponse.data ||
          apiResponse.analysis ||
          "Pertanyaan Anda sedang diproses...";
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: responseContent,
        timestamp: new Date(),
        stockCode: stockCode || undefined,
        hasStockAnalysis,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error in AI response:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "Maaf, terjadi kesalahan saat menganalisa saham. Silakan coba lagi dalam beberapa saat.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message) => (
          <div key={message.id}>
            <MessageBubble message={message} />
            {message.hasStockAnalysis && message.stockCode && (
              <div className="ml-14 mt-3">
                <StockAnalysis
                  stockCode={message.stockCode}
                  analysis={message.content}
                />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="bg-muted/50 rounded-2xl px-4 py-3 max-w-md">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                <div
                  className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
                <div
                  className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                  style={{ animationDelay: "0.4s" }}
                ></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-card/50 backdrop-blur-sm p-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ketik kode saham atau pertanyaan Anda... (contoh: BBCA)"
              className="w-full px-4 py-3 pr-12 bg-muted/50 border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring resize-none"
              rows={1}
              style={{ minHeight: "48px", maxHeight: "120px" }}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping}
              className="absolute right-2 bottom-2 w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-blue-500/30 transition-all"
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            AI dapat membuat kesalahan. Selalu lakukan riset sendiri sebelum
            berinvestasi.
          </p>
        </div>
      </div>
    </div>
  );
}
