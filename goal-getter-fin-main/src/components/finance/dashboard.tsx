import { useEffect, useState } from "react";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Wallet,
  TrendingUp,
  Target,
  PlusCircle,
  ShoppingCart,
  Home,
  Car,
  Utensils,
  GamepadIcon,
  ArrowDownLeft,
  CreditCard,
  Gift,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import financeHero from "@/assets/finance-hero.jpg";

// ---------------- Helper Functions ----------------
const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case "shopping":
      return ShoppingCart;
    case "food":
      return Utensils;
    case "transport":
      return Car;
    case "entertainment":
      return GamepadIcon;
    case "bills":
      return CreditCard;
    default:
      return Wallet;
  }
};

const getCategoryLabel = (category: string) => {
  const labels: { [key: string]: string } = {
    food: "Ăn uống",
    shopping: "Mua sắm",
    transport: "Di chuyển",
    entertainment: "Giải trí",
    bills: "Hóa đơn",
    salary: "Lương",
    investment: "Đầu tư",
    other: "Khác",
  };
  return labels[category] || category;
};

// Format số tiền VND chuẩn
const formatVND = (amount: number) => `₫${amount.toLocaleString("vi-VN")}`;

// Load dữ liệu từ localStorage
const loadTransactions = () => {
  try {
    return JSON.parse(localStorage.getItem("transactions") || "[]");
  } catch {
    return [];
  }
};

const loadGoals = () => {
  try {
    return JSON.parse(localStorage.getItem("goals") || "[]");
  } catch {
    return [];
  }
};

// ---------------- Dashboard Component ----------------
export function Dashboard() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState(loadTransactions());
  const [goals, setGoals] = useState(loadGoals());
  const [showAll, setShowAll] = useState(false);

  // Lắng nghe localStorage thay đổi từ AddTransaction & Goals
  useEffect(() => {
    const handleStorageChange = () => {
      setTransactions(loadTransactions());
      setGoals(loadGoals());
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const balance = transactions.reduce(
    (sum, tx) => (tx.type === "income" ? sum + tx.amount : sum - tx.amount),
    0
  );

  const now = new Date();
  const monthlyIncome = transactions
    .filter(
      (tx) =>
        tx.type === "income" && new Date(tx.date).getMonth() === now.getMonth()
    )
    .reduce((sum, tx) => sum + tx.amount, 0);

  const monthlyExpenses = transactions
    .filter(
      (tx) =>
        tx.type === "expense" && new Date(tx.date).getMonth() === now.getMonth()
    )
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalGoalProgress =
    goals.length > 0
      ? Math.round(
          goals.reduce(
            (sum, goal) =>
              sum + ((goal.savedAmount || 0) / goal.targetAmount) * 100,
            0
          ) / goals.length
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-primary p-8 text-white shadow-glow">
        <div className="relative z-10 space-y-4">
          <h1 className="text-3xl font-bold">Chào mừng đến với Finance Mentor!</h1>
          <p className="text-white/90">Quản lý tài chính thông minh với AI hỗ trợ 24/7</p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="bg-white text-primary hover:bg-white/90"
              onClick={() => navigate("/add-transaction")}
            >
              <PlusCircle className="mr-2 h-4 w-4" /> Bắt đầu ghi chi tiêu
            </Button>
            <Button
              variant="outline"
              className="bg-amber-500/90 text-white hover:bg-amber-500"
              onClick={() => navigate("/challenges")}
            >
              <Gift className="mr-2 h-4 w-4" /> Điểm danh nhận quà
            </Button>
          </div>
        </div>
        <div className="absolute inset-0 opacity-20">
          <img
            src={financeHero}
            alt="Finance Hero"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Số dư hiện tại"
          value={formatVND(balance)}
          change={balance > 0 ? "+Tích cực" : "Cần cải thiện"}
          icon={Wallet}
          trend={balance > 0 ? "up" : "down"}
        />
        <StatCard
          title="Thu nhập tháng này"
          value={formatVND(monthlyIncome)}
          change="Thu nhập tháng này"
          icon={TrendingUp}
          trend="up"
        />
        <StatCard
          title="Chi tiêu tháng này"
          value={formatVND(monthlyExpenses)}
          change="Chi tiêu tháng này"
          icon={ArrowDownLeft}
          trend="neutral"
        />
        <StatCard
          title="Tiến độ mục tiêu"
          value={`${totalGoalProgress}%`}
          change={`${goals.length} mục tiêu đang theo dõi`}
          icon={Target}
          trend="up"
        />
      </div>

      {/* Recent Transactions & Goals */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Transactions */}
        <Card className="shadow-card bg-gradient-card border-0">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Giao dịch gần đây</CardTitle>
            {transactions.length > 5 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? "Thu gọn" : "Xem tất cả"}
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {(showAll ? transactions : transactions.slice(0, 5)).map(
              (transaction) => {
                const IconComponent = getCategoryIcon(transaction.category);
                return (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`p-2 rounded-full ${
                          transaction.type === "income"
                            ? "bg-success/10"
                            : "bg-expense/10"
                        }`}
                      >
                        <IconComponent
                          className={`h-4 w-4 ${
                            transaction.type === "income"
                              ? "text-success"
                              : "text-expense"
                          }`}
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {transaction.note || transaction.description}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {getCategoryLabel(transaction.category)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-medium ${
                          transaction.type === "income"
                            ? "text-success"
                            : "text-expense"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatVND(transaction.amount)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString("vi-VN")}
                      </p>
                    </div>
                  </div>
                );
              }
            )}
            {transactions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Chưa có giao dịch nào</p>
                <Button
                  variant="outline"
                  className="mt-2"
                  onClick={() => navigate("/add-transaction")}
                >
                  Thêm giao dịch đầu tiên
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial Goals */}
        <Card className="shadow-card bg-gradient-card border-0">
          <CardHeader>
            <CardTitle className="text-lg">Mục tiêu tài chính</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {goals.map((goal) => {
              const progress = Math.round(
                ((goal.savedAmount || 0) / goal.targetAmount) * 100
              );
              const Icon = goal.category === "house" ? Home : Car;
              return (
                <div key={goal.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-full bg-primary/10">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{goal.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatVND(goal.savedAmount || 0)} /{" "}
                          {formatVND(goal.targetAmount)}
                        </p>
                      </div>
                    </div>
                    <Badge variant={progress >= 50 ? "secondary" : "outline"}>
                      {progress}%
                    </Badge>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-gradient-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {goals.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Chưa có mục tiêu nào</p>
                <Button
                  variant="outline"
                  className="mt-2"
                  onClick={() => navigate("/goals")}
                >
                  Thêm mục tiêu đầu tiên
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      <Card className="shadow-floating bg-gradient-card border-0 border-l-4 border-l-primary">
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <TrendingUp className="mr-2 h-5 w-5 text-primary" /> AI Insights & Gợi ý
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-4 bg-success/5 rounded-lg border-l-4 border-l-success">
              <p className="text-sm">
                <span className="font-semibold text-success">Tuyệt vời!</span>{" "}
                Bạn đã tiết kiệm được 12% so với tháng trước. Hãy duy trì thói quen
                tốt này!
              </p>
            </div>
            <div className="p-4 bg-warning/5 rounded-lg border-l-4 border-l-warning">
              <p className="text-sm">
                <span className="font-semibold text-warning">Chú ý:</span> Chi tiêu
                cho "Ăn uống" đã tăng 20% so với tuần trước. Thử nấu ăn tại nhà để
                tiết kiệm nhé!
              </p>
            </div>
            <div className="p-4 bg-primary/5 rounded-lg border-l-4 border-l-primary">
              <p className="text-sm">
                <span className="font-semibold text-primary">Gợi ý:</span> Với tốc độ
                tiết kiệm hiện tại, bạn có thể đạt mục tiêu mua nhà sớm hơn 3 tháng!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
