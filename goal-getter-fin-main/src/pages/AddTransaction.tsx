"use client";

import { useState } from "react";
import { v4 as uuid } from "uuid";
import Tesseract from "tesseract.js";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowUpRight, ArrowDownLeft, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// ✅ Mock API dữ liệu ngân hàng
const mockBankTransactions = [
  {
    id: "b1",
    amount: 500000,
    category: "food",
    date: "2025-09-08",
    description: "Thanh toán tại Highlands Coffee",
  },
  {
    id: "b2",
    amount: 1200000,
    category: "shopping",
    date: "2025-09-07",
    description: "Thanh toán Shopee",
  },
  {
    id: "b3",
    amount: 350000,
    category: "entertainment",
    date: "2025-09-06",
    description: "Thanh toán Netflix",
  },
];

// ✅ Danh mục giao dịch
const categories = [
  { value: "food", label: "Ăn uống" },
  { value: "shopping", label: "Mua sắm" },
  { value: "transport", label: "Di chuyển" },
  { value: "entertainment", label: "Giải trí" },
  { value: "bills", label: "Hóa đơn" },
  { value: "salary", label: "Lương" },
  { value: "investment", label: "Đầu tư" },
  { value: "other", label: "Khác" },
];

// ✅ Hàm load từ localStorage
function loadTransactions() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("transactions") || "[]");
  } catch {
    return [];
  }
}

export default function AddTransaction() {
  const { toast } = useToast();

  // Form nhập thủ công
  const [txType, setTxType] = useState<"expense" | "income">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  // Scan hóa đơn
  const [file, setFile] = useState<File | null>(null);
  const [scanResult, setScanResult] = useState<any>(null);
  const [loadingScan, setLoadingScan] = useState(false);

  // ✅ Lưu giao dịch
  const saveTransaction = () => {
    if (!amount || !category || !note) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin",
        variant: "destructive",
      });
      return;
    }
    const current = loadTransactions();
    const newTx = {
      id: uuid(),
      type: txType,
      amount: parseInt(amount),
      category,
      date,
      note,
    };
    localStorage.setItem("transactions", JSON.stringify([...current, newTx]));
    window.dispatchEvent(new Event("storage"));
    toast({
      title: "Thành công!",
      description: `Đã thêm giao dịch ${newTx.amount.toLocaleString("vi-VN")}đ`,
    });
    setAmount("");
    setCategory("");
    setNote("");
    setDate(new Date().toISOString().split("T")[0]);
  };

  // ✅ Chọn từ ngân hàng → điền vào form
  const handleSelectBankTx = (b: any) => {
    setTxType("expense");
    setAmount(b.amount.toString());
    setCategory(b.category);
    setNote(`Ngân hàng: ${b.description}`);
    setDate(b.date);
  };

  // ✅ Scan hóa đơn bằng OCR
  const handleScan = async () => {
    if (!file) return;
    setLoadingScan(true);
    try {
      const {
        data: { text },
      } = await Tesseract.recognize(file, "vie+eng");
      const lines = text
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l);

      const store = lines[0] || "Không rõ";
      const moneyRegex = /(Tổng|Tong|Amount|Thanh toán|Total)[^\d]*([\d.,]+)/i;
      const moneyMatch = text.match(moneyRegex);
      const money =
        moneyMatch ? parseInt(moneyMatch[2].replace(/[^\d]/g, "")) : 0;

      const dateRegex = /(Date|Ngày|Ngay|Time)[:\s\-]*([0-9\/:\-\s]+)/i;
      const dateMatch = text.match(dateRegex);
      const time = dateMatch
        ? dateMatch[2].trim()
        : new Date().toISOString().split("T")[0];

      setScanResult({
        store,
        amount: money,
        time,
        category: "food",
      });
    } catch (err) {
      console.error("OCR error:", err);
      toast({
        title: "Lỗi",
        description: "Không thể quét hóa đơn",
        variant: "destructive",
      });
    }
    setLoadingScan(false);
  };

  // ✅ Lưu từ hóa đơn → điền vào form trước
  const handleSaveScan = () => {
    if (!scanResult) return;
    setTxType("expense");
    setAmount(scanResult.amount.toString());
    setCategory(scanResult.category);
    setNote(`Scan từ hóa đơn ${scanResult.store}`);
    setDate(scanResult.time); // ✅ điền luôn vào form
    setScanResult(null);
    setFile(null);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Thêm giao dịch</h1>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Form nhập thủ công */}
        <Card>
          <CardHeader>
            <CardTitle>Thông tin giao dịch</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveTransaction();
              }}
              className="space-y-4"
            >
              {/* Loại */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={txType === "expense" ? "default" : "outline"}
                  onClick={() => setTxType("expense")}
                >
                  <ArrowDownLeft className="mr-2 h-4 w-4" /> Chi tiêu
                </Button>
                <Button
                  type="button"
                  variant={txType === "income" ? "default" : "outline"}
                  onClick={() => setTxType("income")}
                >
                  <ArrowUpRight className="mr-2 h-4 w-4" /> Thu nhập
                </Button>
              </div>

              {/* Số tiền */}
              <div>
                <Label>Số tiền (VND)</Label>
                <Input
                  type="text"
                  value={
                    amount ? parseInt(amount).toLocaleString("vi-VN") : ""
                  }
                  onChange={(e) =>
                    setAmount(e.target.value.replace(/\D/g, ""))
                  }
                />
              </div>

              {/* Danh mục */}
              <div>
                <Label>Danh mục</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn danh mục" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                    <SelectItem value="custom">Khác (tự nhập)</SelectItem>
                  </SelectContent>
                </Select>
                {category === "custom" && (
                  <Input
                    placeholder="Nhập danh mục"
                    className="mt-2"
                    onChange={(e) => setCategory(e.target.value)}
                  />
                )}
              </div>

              {/* Mô tả */}
              <div>
                <Label>Mô tả</Label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              {/* Ngày */}
              <div>
                <Label>Ngày</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full">
                <Save className="mr-2 h-4 w-4" /> Lưu giao dịch
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Scan + Ngân hàng + Gợi ý */}
        <div className="space-y-4">
          {/* Scan hóa đơn */}
          <Card>
            <CardHeader>
              <CardTitle>📷 Scan hóa đơn</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              {file && (
                <img
                  src={URL.createObjectURL(file)}
                  alt="preview"
                  className="w-40 rounded border"
                />
              )}
              <Button onClick={handleScan} disabled={!file || loadingScan}>
                {loadingScan ? "Đang quét..." : "Quét hóa đơn"}
              </Button>
              {scanResult && (
                <div className="space-y-2 text-sm border p-3 rounded">
                  <p><b>Cửa hàng:</b> {scanResult.store}</p>
                  <p>
                    <b>Số tiền:</b>{" "}
                    {scanResult.amount.toLocaleString("vi-VN")} đ
                  </p>
                  <p><b>Ngày:</b> {scanResult.time}</p>

                  <Button onClick={handleSaveScan} className="w-full mt-2">
                    Điền vào form
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ngân hàng */}
          <Card>
            <CardHeader>
              <CardTitle>🏦 Liên kết ngân hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockBankTransactions.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between border-b pb-2"
                >
                  <div>
                    <p className="font-medium">{b.description}</p>
                    <p className="text-xs text-gray-500">{b.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {b.amount.toLocaleString("vi-VN")}đ
                    </p>
                    <Button size="sm" onClick={() => handleSelectBankTx(b)}>
                      Chọn
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Gợi ý hôm nay */}
          <Card>
            <CardHeader>
              <CardTitle>Gợi ý hôm nay</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-primary/5 rounded-lg border-l-4 border-l-primary">
                <p className="text-sm">
                  <span className="font-semibold text-primary">💡 Mẹo:</span> Hãy
                  ghi chép mọi khoản chi tiêu, dù nhỏ!
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
