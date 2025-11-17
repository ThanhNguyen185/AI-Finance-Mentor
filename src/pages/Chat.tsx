"use client";

import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { ScrollArea } from "../components/ui/scroll-area";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Send, Bot, User, MessageCircle } from "lucide-react";

interface Message {
  id: string;
  content: string;
  sender: "user" | "ai";
  timestamp: Date;
}

const mockMessages: Message[] = [
  {
    id: "1",
    content:
      "Chào bạn! Tôi là AI Finance Mentor. Tôi có thể giúp bạn tư vấn tài chính hoặc ghi lại chi tiêu. Bạn muốn thử không?",
    sender: "ai",
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
  },
];

const quickQuestions = [
  "Làm sao để tiết kiệm hiệu quả?",
  "Tôi nên đầu tư vào đâu?",
  "Cách lập ngân sách chi tiêu?",
  "Mẹo giảm chi tiêu hàng tháng?",
  "Hôm qua ăn sáng hết 20k",
  "Sáng nay mua Shopee hết 150k",
];

// ---- Lưu giao dịch vào localStorage ----
function saveTransaction(tx: any) {
  const transactions = JSON.parse(localStorage.getItem("transactions") || "[]");
  transactions.push(tx);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  // Kích hoạt cả listeners trên tab hiện tại
  window.dispatchEvent(new Event("storage"));
}

// ---- Phân loại danh mục từ text ----
function detectCategory(text: string) {
  const t = text.toLowerCase();
  if (/\b(ăn|uống|cafe|cà phê|bữa|cơm|trưa|sáng)\b/.test(t)) return "ăn uống";
  if (/\b(shopee|tiki|lazada|mua|sắm|mua sắm|shopping)\b/.test(t)) return "mua sắm";
  if (/\b(taxi|grab|xăng|xe|bus|di chuyển)\b/.test(t)) return "di chuyển";
  if (/\b(game|xem phim|rạp|giải trí)\b/.test(t)) return "giải trí";
  if (/\b(điện|nước|internet|wifi|hóa đơn|hóa đơn)\b/.test(t)) return "hóa đơn";
  return "khác";
}

// ---- Lấy ngày từ text (đơn giản: hôm qua / hôm nay / mặc định hôm nay) ----
function parseDateFromText(text: string) {
  const t = text.toLowerCase();
  const now = new Date();
  if (/\bhôm qua\b|\bhom qua\b|\bqua\b/.test(t)) {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString();
  }
  if (/\bhôm nay\b|\bhom nay\b/.test(t)) {
    return now.toISOString();
  }
  // có thể mở rộng parse "hôm kia", "tuần trước", "15/01/2024", ...
  return now.toISOString();
}

/**
 * parseTransactionInput (mạnh hơn)
 * - Loại bỏ cụm chỉ ngày/weekday trước khi dò số
 * - Ưu tiên số có đơn vị (k, đ, vnđ, nghìn, triệu, m)
 * - Nếu không có đơn vị, bắt số có dấu phân nghìn hoặc số >= 1000
 * - Không tự động nhân những số <1000 (tránh bắt '3' của "Thứ 3")
 */
function parseTransactionInput(text: string) {
  const original = text;
  let t = text.toLowerCase();

  // 1) loại bỏ các cụm "thứ 2..7", "t2..t7", "tuần 2" để tránh bắt số ngày/tuần
  t = t.replace(/\b(thứ|thu)\s*[2-7]\b/gi, " ");
  t = t.replace(/\bt[2-7]\b/gi, " ");
  t = t.replace(/\b(tuần|tuan)\s*(trước|rồi|qua)?\b/gi, " ");
  t = t.replace(/\b(tháng|thang)\s*\d{1,2}\b/gi, " ");
  t = t.replace(/\b(ngày|ngay)\s*\d{1,2}\b/gi, " ");

  // 2) chuẩn hóa
  t = t.replace(/,/g, ".").replace(/\s+/g, " ").trim();

  // 3) tìm các số có đơn vị: k, nghìn, đ, vnđ, triệu, m
  const unitRegex = /(\d{1,3}(?:[.,]\d+)?|\d+(?:[.,]\d+)?)(?:\s*)(k|K|ka|Ka|nghìn|nghin|đ|₫|vnd|vnđ|triệu|tr|m)\b/gi;
  const unitCandidates: { value: number; index: number; raw: string; around: string }[] = [];
  let um;
  while ((um = unitRegex.exec(t)) !== null) {
    const numStr = um[1].replace(/\./g, "").replace(",", ".");
    const num = parseFloat(numStr);
    const unit = (um[2] || "").toLowerCase();
    let mul = 1;
    if (/^k|nghìn|nghin$/i.test(unit)) mul = 1000;
    else if (/^m|triệu|tr$/i.test(unit)) mul = 1000000;
    else mul = 1; // 'đ', 'vnd' => đơn vị chính
    const value = Math.round(num * mul);
    unitCandidates.push({
      value,
      index: um.index,
      raw: um[0],
      around: t.slice(Math.max(0, um.index - 30), Math.min(t.length, um.index + 30))
    });
  }

  // chọn candidate theo ngữ cảnh (động từ chỉ chi tiêu)
  const expenseVerbs = /\b(hết|tiêu|mua|trả|chi|nộp|thanh toán|mất)\b/;
  if (unitCandidates.length > 0) {
    const scored = unitCandidates.map(c => {
      let score = 0;
      if (expenseVerbs.test(c.around)) score += 2;
      if (c.index > t.length * 0.5) score += 1; // ưu tiên ở cuối câu
      return { c, score };
    });
    scored.sort((a, b) => b.score - a.score || b.c.index - a.c.index);
    const best = scored[0].c;
    return {
      id: Date.now().toString(),
      type: "expense",
      amount: best.value,
      category: detectCategory(original),
      note: original,
      date: parseDateFromText(original)
    };
  }

  // 4) Không có đơn vị: tìm số có dấu phân nghìn như 1.200 hoặc 15.000 hoặc số >= 1000
  const separatorRegex = /(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d+)*)/g;
  const sepMatches = [...t.matchAll(separatorRegex)];
  if (sepMatches.length > 0) {
    const last = sepMatches[sepMatches.length - 1][0];
    const val = parseInt(last.replace(/[.,]/g, ""), 10);
    const idx = t.lastIndexOf(last);
    const around = t.slice(Math.max(0, idx - 30), Math.min(t.length, idx + 30));
    if (expenseVerbs.test(around) || val >= 1000) {
      return {
        id: Date.now().toString(),
        type: "expense",
        amount: val,
        category: detectCategory(original),
        note: original,
        date: parseDateFromText(original)
      };
    }
  }

  // 5) fallback: tìm số nguyên không có dấu - chỉ chấp nhận nếu >= 1000 (tránh '3' của "Thứ 3")
  const numOnlyRegex = /(\d+(?:[.,]\d+)?)/g;
  const nums = [...t.matchAll(numOnlyRegex)].map(m => ({ raw: m[0], idx: m.index ?? 0 }));
  if (nums.length > 0) {
    // chọn số có ngữ cảnh 'tiêu' nếu có
    for (const cand of nums) {
      const around = t.slice(Math.max(0, cand.idx - 30), Math.min(t.length, cand.idx + 30));
      const raw = cand.raw.replace(",", ".");
      const parsed = parseFloat(raw);
      if (parsed >= 1000 || expenseVerbs.test(around)) {
        const value = Math.round(parsed >= 1000 ? parsed : parsed); // parsed already in units
        if (value >= 1) {
          // nếu parsed <1000 and expenseVerbs true, vẫn hãy cautious: only accept if >=1000
          if (value < 1000 && !expenseVerbs.test(around)) continue;
          if (value < 1000 && expenseVerbs.test(around)) {
            // vẫn không tự scale; reject to avoid mistakes
            continue;
          }
          return {
            id: Date.now().toString(),
            type: "expense",
            amount: Math.round(value),
            category: detectCategory(original),
            note: original,
            date: parseDateFromText(original)
          };
        }
      }
    }
  }

  // 6) Không tìm được amount hợp lý => trả về null (không tự ghi)
  return null;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString() + "-user",
      content,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      let aiText = "";

      const tx = parseTransactionInput(content);
      if (tx) {
        saveTransaction(tx);
        aiText = `✅ Đã ghi nhận chi tiêu: ${tx.amount.toLocaleString("vi-VN", { style: "currency", currency: "VND" })} cho "${tx.category}" (${tx.note}).`;
      } else {
        aiText = getAIResponse(content);
      }

      const aiResponse: Message = {
        id: Date.now().toString() + "-ai",
        content: aiText,
        sender: "ai",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsTyping(false);
    }, 900);
  };

  const getAIResponse = (userMessage: string): string => {
    const responses = [
      "Bạn có thể thử quy tắc 50/30/20 để quản lý tài chính.",
      "Hãy tạo quỹ khẩn cấp trước khi đầu tư.",
      "Theo dõi chi tiêu 1 tháng để lập ngân sách hợp lý.",
      "Nên cắt giảm các chi phí không cần thiết như dịch vụ ít dùng.",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">AI Finance Chat</h1>
        <Badge variant="secondary" className="bg-primary/10 text-primary">
          <Bot className="mr-1 h-3 w-3" />
          AI Online
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Quick Questions */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Câu hỏi nhanh</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {quickQuestions.map((q, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="sm"
                  className="w-full text-left justify-start h-auto p-3 whitespace-normal break-words"
                  onClick={() => handleSendMessage(q)}
                >
                  {q}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-3">
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center">
                <MessageCircle className="mr-2 h-5 w-5" />
                Chat với AI Finance Mentor
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 p-0">
              <ScrollArea className="h-full p-4">
                <div className="space-y-4">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className="flex max-w-[80%] items-start space-x-2">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback
                            className={m.sender === "user" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}
                          >
                            {m.sender === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                          </AvatarFallback>
                        </Avatar>

                        <div className={`rounded-lg p-3 ${m.sender === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                          <p className="text-sm">{m.content}</p>
                          <p className="text-xs mt-1 text-muted-foreground">
                            {m.timestamp.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="flex items-start space-x-2">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-accent text-accent-foreground">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="bg-muted rounded-lg p-3">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>

            {/* Input */}
            <div className="border-t p-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Nhập câu hỏi hoặc chi tiêu..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => { if (e.key === "Enter") handleSendMessage(inputValue); }}
                  disabled={isTyping}
                />
                <Button onClick={() => handleSendMessage(inputValue)} disabled={isTyping || !inputValue.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                💡 Bạn có thể nhập tự nhiên: "Hôm qua ăn sáng 20k", "Mua Shopee 150k"
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}