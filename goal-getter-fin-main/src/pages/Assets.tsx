"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

type Asset = {
  id: string;
  name: string;
  type: string;
  value: number;
  description?: string;
  image?: string;
};

// ✅ Custom Tooltip
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0];
    return (
      <div className="bg-white p-2 border rounded shadow">
        <p className="text-sm font-medium">
          {name}: {value.toLocaleString("vi-VN")} ₫
        </p>
      </div>
    );
  }
  return null;
};

// ✅ Custom Label hiển thị % bên trong Pie
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={14}
      fontWeight="bold"
    >
      {(percent * 100).toFixed(0)}%
    </text>
  );
};

export default function Assets() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [newAsset, setNewAsset] = useState<Partial<Asset>>({});
  const [customType, setCustomType] = useState("");
  const [valueInput, setValueInput] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("assets");
    if (saved) setAssets(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("assets", JSON.stringify(assets));
  }, [assets]);

  const totalValue = assets.reduce((acc, a) => acc + a.value, 0);

  const chartData = [
    {
      name: "Giấy tờ có giá",
      value: assets
        .filter((a) =>
          ["Cổ phiếu", "Trái phiếu", "Chứng chỉ tiền gửi", "Chứng chỉ quỹ"].includes(a.type)
        )
        .reduce((acc, a) => acc + a.value, 0),
    },
    {
      name: "Bất động sản",
      value: assets
        .filter((a) =>
          ["Nhà", "Đất", "Căn hộ chung cư", "Suất đầu tư dự án bất động sản"].includes(a.type)
        )
        .reduce((acc, a) => acc + a.value, 0),
    },
    {
      name: "Tài sản tích trữ",
      value: assets
        .filter((a) => ["Sổ tiết kiệm", "Vàng", "Ngoại tệ"].includes(a.type))
        .reduce((acc, a) => acc + a.value, 0),
    },
  ];

  const addAsset = () => {
    if (!newAsset.name || !newAsset.type || !newAsset.value) return;
    const type = newAsset.type === "Khác" ? customType : newAsset.type;
    setAssets([
      ...assets,
      { ...(newAsset as Asset), type: type || "Khác", id: Date.now().toString() },
    ]);
    setNewAsset({});
    setCustomType("");
    setValueInput("");
  };

  const removeAsset = (id: string) => {
    setAssets(assets.filter((a) => a.id !== id));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setNewAsset({ ...newAsset, image: url });
    }
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\./g, "");
    if (!isNaN(Number(raw))) {
      setValueInput(Number(raw).toLocaleString("vi-VN"));
      setNewAsset({ ...newAsset, value: Number(raw) });
    } else {
      setValueInput(e.target.value);
    }
  };

  const suggestions = {
    anToan: "An toàn: 60% Tích trữ, 30% Bất động sản, 10% Giấy tờ có giá.",
    canBang: "Cân bằng: 40% Tích trữ, 30% Bất động sản, 30% Giấy tờ có giá.",
    tangTruong: "Tăng trưởng: 20% Tích trữ, 20% Bất động sản, 60% Giấy tờ có giá.",
  };

  const alerts: string[] = [];
  if (assets.some((a) => a.type === "Sổ tiết kiệm" || a.type === "Chứng chỉ tiền gửi")) {
    alerts.push("⏰ Nhắc: Kiểm tra lịch đáo hạn sổ tiết kiệm / chứng chỉ tiền gửi.");
  }
  if (assets.some((a) => a.type === "Cổ phiếu")) {
    alerts.push("⚠️ Cảnh báo: Biến động mạnh trên thị trường chứng khoán.");
  }
  if (assets.some((a) => a.type === "Đất" || a.type === "Nhà")) {
    alerts.push("⚠️ Cảnh báo: Biến động mạnh trên thị trường chứng khoán.");
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Quản lý Tài sản & Đầu tư</h1>

      {/* Form thêm tài sản */}
      <Card>
        <CardHeader>
          <CardTitle>Thêm tài sản / đầu tư</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Tên tài sản"
            value={newAsset.name || ""}
            onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
          />

          <Select
            onValueChange={(val) => setNewAsset({ ...newAsset, type: val })}
            value={newAsset.type}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn loại tài sản" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Cổ phiếu">Cổ phiếu</SelectItem>
              <SelectItem value="Trái phiếu">Trái phiếu</SelectItem>
              <SelectItem value="Chứng chỉ tiền gửi">Chứng chỉ tiền gửi</SelectItem>
              <SelectItem value="Chứng chỉ quỹ">Chứng chỉ quỹ</SelectItem>
              <SelectItem value="Nhà">Nhà</SelectItem>
              <SelectItem value="Đất">Đất</SelectItem>
              <SelectItem value="Căn hộ chung cư">Căn hộ chung cư</SelectItem>
              <SelectItem value="Suất đầu tư dự án bất động sản">Suất đầu tư dự án bất động sản</SelectItem>
              <SelectItem value="Sổ tiết kiệm">Sổ tiết kiệm</SelectItem>
              <SelectItem value="Vàng">Vàng</SelectItem>
              <SelectItem value="Ngoại tệ">Ngoại tệ</SelectItem>
              <SelectItem value="Khác">Khác</SelectItem>
            </SelectContent>
          </Select>

          {newAsset.type === "Khác" && (
            <Input
              placeholder="Nhập loại tài sản khác"
              value={customType}
              onChange={(e) => setCustomType(e.target.value)}
            />
          )}

          <Input
            placeholder="Giá trị (VND)"
            value={valueInput}
            onChange={handleValueChange}
          />

          <Textarea
            placeholder="Mô tả (tuỳ chọn)"
            value={newAsset.description || ""}
            onChange={(e) => setNewAsset({ ...newAsset, description: e.target.value })}
          />

          <Input type="file" accept="image/*" onChange={handleImageUpload} />

          <Button onClick={addAsset}>Thêm</Button>
        </CardContent>
      </Card>

      {/* Danh sách tài sản */}
      <Card>
        <CardHeader>
          <CardTitle>Danh mục tài sản</CardTitle>
        </CardHeader>
        <CardContent>
          {assets.length === 0 ? (
            <p>Chưa có tài sản nào</p>
          ) : (
            <ul className="space-y-4">
              {assets.map((a) => (
                <li key={a.id} className="border-b pb-4 flex justify-between">
                  <div>
                    <p className="font-medium">{a.name} ({a.type})</p>
                    <p>{a.value.toLocaleString("vi-VN")} ₫</p>
                    {a.description && <p className="text-sm text-muted-foreground">{a.description}</p>}
                    {a.image && <img src={a.image} alt={a.name} className="w-24 h-24 mt-2 object-cover rounded" />}
                  </div>
                  <Button variant="destructive" onClick={() => removeAsset(a.id)}>Xóa</Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Biểu đồ cơ cấu */}
      <Card>
        <CardHeader>
          <CardTitle>Cơ cấu danh mục</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center">
            <PieChart width={400} height={320}>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
                label={renderCustomizedLabel}
              >
                <Cell fill="#2F5597" />
                <Cell fill="#2CA197" />
                <Cell fill="#E69138" />
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                layout="horizontal"
                align="center"
                verticalAlign="bottom"
                wrapperStyle={{ marginTop: 20 }}
              />
            </PieChart>
            <p className="mt-4 font-medium">
              Tổng giá trị: {totalValue.toLocaleString("vi-VN")} ₫
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Gợi ý phân bổ */}
      <Card>
        <CardHeader>
          <CardTitle>Gợi ý phân bổ tài sản</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p>{suggestions.anToan}</p>
          <p>{suggestions.canBang}</p>
          <p>{suggestions.tangTruong}</p>
        </CardContent>
      </Card>

      {/* Cảnh báo */}
      {alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Cảnh báo & Nhắc nhở</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {alerts.map((alert, idx) => (
              <p key={idx}>{alert}</p>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
