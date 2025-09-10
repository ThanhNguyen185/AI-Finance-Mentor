import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  PlusCircle, 
  Home, 
  Car, 
  Plane, 
  GraduationCap,
  Target,
  Calendar,
  DollarSign,
  Trash,
  Pencil,
  PiggyBank,
  Sparkles
} from "lucide-react";

// --------- Icon mapping ---------
const goalIcons = {
  house: Home,
  car: Car,
  travel: Plane,
  education: GraduationCap,
  other: Target,
};

const mockGoals = [
  {
    id: 1,
    title: "Mua nhà",
    targetAmount: 500000000,
    savedAmount: 340000000,
    deadline: "2026-12-31",
    category: "house",
    monthlyTarget: 8000000,
  },
  {
    id: 2,
    title: "Mua xe",
    targetAmount: 800000000,
    savedAmount: 120000000,
    deadline: "2027-06-30",
    category: "car",
    monthlyTarget: 15000000,
  },
];

export default function Goals() {
  const [goals, setGoals] = useState<typeof mockGoals>([]);
  const [newGoal, setNewGoal] = useState({ title: "", targetAmount: 0, deadline: "", category: "other" });
  const [editGoal, setEditGoal] = useState<any | null>(null);
  const [savingInput, setSavingInput] = useState<{ [id: number]: number }>({});
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  // Load localStorage
  useEffect(() => {
    const stored = localStorage.getItem("goals");
    if (stored) setGoals(JSON.parse(stored));
    else setGoals(mockGoals);
  }, []);

  // Save localStorage
  useEffect(() => {
    if (goals.length > 0) localStorage.setItem("goals", JSON.stringify(goals));
  }, [goals]);

  const getMonthsBetween = (deadline: string) => {
    const now = new Date();
    const end = new Date(deadline);
    const diffTime = end.getTime() - now.getTime();
    return Math.max(Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30)), 1);
  };

  const handleAddGoal = () => {
    if (!newGoal.title || !newGoal.targetAmount || !newGoal.deadline) {
      toast({ title: "Lỗi", description: "Vui lòng điền đầy đủ thông tin", variant: "destructive" });
      return;
    }

    const months = getMonthsBetween(newGoal.deadline);
    const goalToAdd = {
      id: Date.now(),
      title: newGoal.title,
      targetAmount: newGoal.targetAmount,
      savedAmount: 0,
      deadline: newGoal.deadline,
      category: newGoal.category,
      monthlyTarget: Math.round(newGoal.targetAmount / months),
    };

    setGoals([...goals, goalToAdd]);
    toast({ title: "Thành công!", description: `Đã thêm mục tiêu "${newGoal.title}"` });

    setNewGoal({ title: "", targetAmount: 0, deadline: "", category: "other" });
    setIsOpen(false);
  };

  const handleDeleteGoal = (id: number) => {
    setGoals(goals.filter((g) => g.id !== id));
    toast({ title: "Đã xóa mục tiêu" });
  };

  const handleEditGoal = () => {
    if (!editGoal) return;
    const months = getMonthsBetween(editGoal.deadline);
    setGoals(
      goals.map((g) =>
        g.id === editGoal.id
          ? { ...editGoal, monthlyTarget: Math.round(editGoal.targetAmount / months) }
          : g
      )
    );
    setEditGoal(null);
    toast({ title: "Đã cập nhật mục tiêu" });
  };

  const handleAddSaving = (id: number) => {
    const amount = savingInput[id] || 0;
    if (amount <= 0) return;

    setGoals(
      goals.map((g) =>
        g.id === id ? { ...g, savedAmount: g.savedAmount + amount } : g
      )
    );
    setSavingInput({ ...savingInput, [id]: 0 });
    toast({ title: "Thành công!", description: `Đã thêm ₫${amount.toLocaleString()} vào mục tiêu` });
  };

  const getProgressPercentage = (saved: number, target: number) =>
    Math.min((saved / target) * 100, 100);

  const getTimeRemaining = (deadline: string) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - now.getTime();
    const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));
    return diffMonths > 0 ? `${diffMonths} tháng` : "Quá hạn";
  };

  // --------- Hàm hiển thị và nhập số tiền với dấu chấm ---------
  const formatNumberInput = (value: number) => (value ? value.toLocaleString("vi-VN") : "");
  const parseNumberInput = (val: string) => {
    const raw = val.replace(/\D/g, "");
    return raw ? parseInt(raw, 10) : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Mục tiêu tài chính</h1>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button><PlusCircle className="mr-2 h-4 w-4" />Thêm mục tiêu</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Tạo mục tiêu mới</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Label>Tên mục tiêu</Label>
              <Input value={newGoal.title} onChange={(e) => setNewGoal({...newGoal, title: e.target.value})} />
              <Label>Số tiền mục tiêu</Label>
              <Input
                type="text"
                value={formatNumberInput(newGoal.targetAmount)}
                onChange={(e) => setNewGoal({...newGoal, targetAmount: parseNumberInput(e.target.value)})}
              />
              <Label>Danh mục</Label>
              <Select value={newGoal.category} onValueChange={(value) => setNewGoal({...newGoal, category: value})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="house">🏠 Mua nhà</SelectItem>
                  <SelectItem value="car">🚗 Mua xe</SelectItem>
                  <SelectItem value="travel">✈️ Du lịch</SelectItem>
                  <SelectItem value="education">🎓 Học tập</SelectItem>
                  <SelectItem value="other">🎯 Khác</SelectItem>
                </SelectContent>
              </Select>
              <Label>Thời hạn</Label>
              <Input type="date" value={newGoal.deadline} onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})} />
              <Button onClick={handleAddGoal} className="w-full">Tạo mục tiêu</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => {
          const IconComponent = goalIcons[goal.category as keyof typeof goalIcons];
          const progress = getProgressPercentage(goal.savedAmount, goal.targetAmount);
          const timeRemaining = getTimeRemaining(goal.deadline);

          return (
            <Card key={goal.id} className="shadow-card bg-gradient-card border-0">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-full bg-primary/10">
                      <IconComponent className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{goal.title}</CardTitle>
                  </div>
                  <Badge>{Math.round(progress)}%</Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <Progress value={progress} className="h-3" />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>₫{goal.savedAmount.toLocaleString()}</span>
                  <span>₫{goal.targetAmount.toLocaleString()}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{timeRemaining}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span>₫{goal.monthlyTarget.toLocaleString()}/tháng</span>
                  </div>
                </div>

                {/* Nhập thêm số tiền tiết kiệm */}
                <div className="flex space-x-2">
                  <Input
                    type="text"
                    value={formatNumberInput(savingInput[goal.id] || 0)}
                    onChange={(e) => setSavingInput({ ...savingInput, [goal.id]: parseNumberInput(e.target.value) })}
                    placeholder="Nhập số tiền"
                  />
                  <Button size="sm" onClick={() => handleAddSaving(goal.id)}>
                    <PiggyBank className="h-4 w-4 mr-1" /> Thêm
                  </Button>
                </div>

                {/* Nút sửa & xóa */}
                <div className="flex justify-end space-x-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => setEditGoal(goal)}>
                    <Pencil className="h-4 w-4 mr-1" /> Sửa
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDeleteGoal(goal.id)}>
                    <Trash className="h-4 w-4 mr-1" /> Xóa
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Dialog sửa mục tiêu */}
      {editGoal && (
        <Dialog open={!!editGoal} onOpenChange={() => setEditGoal(null)}>
          <DialogContent>
            <DialogHeader><DialogTitle>Sửa mục tiêu</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Label>Tên mục tiêu</Label>
              <Input value={editGoal.title} onChange={(e) => setEditGoal({...editGoal, title: e.target.value})} />
              <Label>Số tiền mục tiêu</Label>
              <Input
                type="text"
                value={formatNumberInput(editGoal.targetAmount)}
                onChange={(e) => setEditGoal({...editGoal, targetAmount: parseNumberInput(e.target.value)})}
              />
              <Label>Thời hạn</Label>
              <Input type="date" value={editGoal.deadline} onChange={(e) => setEditGoal({...editGoal, deadline: e.target.value})} />
              <Label>Danh mục</Label>
              <Select value={editGoal.category} onValueChange={(v) => setEditGoal({...editGoal, category: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="house">🏠 Mua nhà</SelectItem>
                  <SelectItem value="car">🚗 Mua xe</SelectItem>
                  <SelectItem value="travel">✈️ Du lịch</SelectItem>
                  <SelectItem value="education">🎓 Học tập</SelectItem>
                  <SelectItem value="other">🎯 Khác</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleEditGoal} className="w-full">Cập nhật</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Gợi ý AI */}
      <div className="p-4 rounded-lg bg-muted/50 border mt-6">
        <div className="flex items-center mb-2">
          <Sparkles className="h-5 w-5 text-primary mr-2" />
          <h2 className="font-semibold">Gợi ý AI</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Hãy ưu tiên những mục tiêu gần đến hạn trước. Bạn có thể cắt giảm chi tiêu không cần thiết để tăng tốc độ tiết kiệm.
        </p>
      </div>
    </div>
  );
}
