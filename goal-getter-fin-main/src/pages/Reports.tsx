"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";

// --------- Load dữ liệu từ localStorage ---------
function loadTransactions() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("transactions") || "[]");
  } catch {
    return [];
  }
}

function loadGoals() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("goals") || "[]");
  } catch {
    return [];
  }
}

// --------- Dữ liệu cho charts ---------
function getMonthlyData(transactions: any[], months = 6) {
  const now = new Date();
  const monthlyData: any[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = `${date.getMonth() + 1}/${date.getFullYear()}`;

    const monthTx = transactions.filter(tx => {
      const txDate = new Date(tx.date);
      return txDate.getFullYear() === date.getFullYear() && txDate.getMonth() === date.getMonth();
    });

    const income = monthTx.filter(tx => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
    const expense = monthTx.filter(tx => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);

    monthlyData.push({ month, income, expense });
  }
  return monthlyData;
}

function getCategoryData(transactions: any[]) {
  const categories: Record<string, number> = {};
  transactions.filter(tx => tx.type === "expense").forEach(tx => {
    categories[tx.category] = (categories[tx.category] || 0) + tx.amount;
  });

  const total = Object.values(categories).reduce((sum, val) => sum + val, 0);

  return Object.entries(categories).map(([category, amount]) => ({
    name: category,
    value: amount,
    percentage: total ? Math.round((amount / total) * 100) : 0,
  }));
}

// --------- Export CSV ---------
function exportCSV(transactions: any[], goals: any[]) {
  let csv = "Loại, Số tiền, Danh mục, Ghi chú, Ngày\n";
  transactions.forEach(tx => {
    csv += `${tx.type},${tx.amount},${tx.category},${tx.note},${tx.date}\n`;
  });
  csv += "\nMục tiêu, Số tiền mục tiêu, Đã tiết kiệm, Hạn, Danh mục\n";
  goals.forEach(g => {
    csv += `${g.title},${g.targetAmount},${g.savedAmount},${g.deadline},${g.category}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `financial_report_${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// --------- Custom label cho Pie ---------
const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percentage
}: any) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) / 2;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={12}
      fontWeight="bold"
    >
      {percentage > 0 ? `${percentage}%` : ""}
    </text>
  );
};

// --------- Reports Component ---------
export default function Reports() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [timeRange, setTimeRange] = useState<number>(6); // mặc định 6 tháng

  useEffect(() => {
    const handleStorageChange = () => {
      setTransactions(loadTransactions());
      setGoals(loadGoals());
    };
    handleStorageChange();
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const monthlyData = getMonthlyData(transactions, timeRange);
  const categoryData = getCategoryData(transactions);

  const totalIncome = monthlyData.reduce((sum, item) => sum + item.income, 0);
  const totalExpense = monthlyData.reduce((sum, item) => sum + item.expense, 0);
  const savings = totalIncome - totalExpense;
  const totalGoalAmount = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const savingsRate = totalGoalAmount ? (savings / totalGoalAmount) * 100 : 0;

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#A28BFE", "#FF6B6B"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Báo cáo tài chính</h1>
        <div className="flex items-center space-x-2">
          <Select value={timeRange.toString()} onValueChange={val => setTimeRange(parseInt(val))}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 tháng</SelectItem>
              <SelectItem value="3">3 tháng</SelectItem>
              <SelectItem value="6">6 tháng</SelectItem>
              <SelectItem value="12">12 tháng</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => exportCSV(transactions, goals)} variant="outline">
            <Download className="mr-2 h-4 w-4" /> Xuất CSV
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader><CardTitle>Tổng thu nhập</CardTitle></CardHeader>
          <CardContent><div className="text-xl font-bold">₫{totalIncome.toLocaleString()}</div></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Tổng chi tiêu</CardTitle></CardHeader>
          <CardContent><div className="text-xl font-bold text-red-600">₫{totalExpense.toLocaleString()}</div></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Tiết kiệm</CardTitle></CardHeader>
          <CardContent><div className="text-xl font-bold text-green-600">₫{savings.toLocaleString()}</div></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Tỷ lệ tiết kiệm</CardTitle></CardHeader>
          <CardContent><div className="text-xl font-bold">{savingsRate.toFixed(1)}%</div></CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* BarChart Thu nhập vs Chi tiêu */}
        <Card>
          <CardHeader><CardTitle>Thu nhập & Chi tiêu theo tháng</CardTitle></CardHeader>
          <CardContent style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: any) => `₫${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="income" stackId="a" fill="#00C49F" />
                <Bar dataKey="expense" stackId="a" fill="#FF4D4F" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* PieChart chi tiêu theo danh mục */}
        <Card>
          <CardHeader><CardTitle>Chi tiêu theo danh mục</CardTitle></CardHeader>
          <CardContent style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  labelLine={false}
                  label={renderCustomizedLabel}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => `₫${value.toLocaleString()}`} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
