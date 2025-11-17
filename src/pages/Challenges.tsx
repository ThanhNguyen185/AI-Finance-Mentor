import { useFinance } from '@/contexts/FinanceContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

// Import đầy đủ icon từ lucide-react
import {
  Trophy,
  Target,
  PiggyBank,
  Gamepad2,
  Gift,
  Calendar,
  Store,
  Star,
  Droplets,
  TreePine,
  Film,
  ShoppingBag,
} from 'lucide-react';

const iconMap = {
  'piggy-bank': PiggyBank,
  'target': Target,
  'gamepad': Gamepad2,
};

const rewardIconMap = {
  'store': Store,
  'film': Film,
  'shopping-bag': ShoppingBag,
};

export default function Challenges() {
  const { state, dispatch } = useFinance();
  const { toast } = useToast();

  // --- Tính tiến độ thử thách ---
  const calculateChallengeProgress = (challenge: any) => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    if (challenge.type === 'save') {
      const monthlyIncome = state.transactions
        .filter(t => {
          const date = new Date(t.date);
          return (
            t.type === 'income' &&
            date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear
          );
        })
        .reduce((sum, t) => sum + t.amount, 0);

      const monthlyExpenses = state.transactions
        .filter(t => {
          const date = new Date(t.date);
          return (
            t.type === 'expense' &&
            date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear
          );
        })
        .reduce((sum, t) => sum + t.amount, 0);

      return Math.max(0, monthlyIncome - monthlyExpenses);
    } else if (challenge.type === 'transaction_count') {
      return state.transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      }).length;
    } else {
      if (challenge.title.toLowerCase().includes('giải trí')) {
        return state.transactions
          .filter(t => {
            const date = new Date(t.date);
            return (
              t.type === 'expense' &&
              t.category === 'entertainment' &&
              date.getMonth() === currentMonth &&
              date.getFullYear() === currentYear
            );
          })
          .reduce((sum, t) => sum + t.amount, 0);
      } else {
        return state.transactions
          .filter(t => {
            const date = new Date(t.date);
            return (
              t.type === 'expense' &&
              date.getMonth() === currentMonth &&
              date.getFullYear() === currentYear
            );
          })
          .reduce((sum, t) => sum + t.amount, 0);
      }
    }
  };

  // --- Nhận thưởng thử thách ---
  const handleClaimReward = (challengeId: string, challengeTitle: string, rewardPoints: number) => {
    dispatch({ type: 'COMPLETE_CHALLENGE', payload: { id: challengeId, points: rewardPoints } });
    toast({
      title: '🎉 Chúc mừng!',
      description: `Bạn đã hoàn thành thử thách "${challengeTitle}". Nhận được ${rewardPoints} xu!`,
    });
  };

  // --- Tưới cây ---
  const handleWaterTree = () => {
    const today = new Date().toDateString();
    if (state.treeGame.lastWaterDate === today) {
      toast({
        title: 'Đã tưới cây hôm nay!',
        description: 'Hãy quay lại vào ngày mai để tiếp tục tưới cây.',
        variant: 'destructive',
      });
      return;
    }

    dispatch({ type: 'WATER_TREE' });
    const newProgress = Math.min(100, state.treeGame.progress + 10);

    if (newProgress >= 100) {
      toast({
        title: '🌳 Cây đã lớn!',
        description: `Cây của bạn đã lên cấp ${state.treeGame.level + 1}! Nhận 10 xu và cây bắt đầu chu kỳ mới.`,
      });
    } else {
      toast({
        title: '💧 Tưới cây thành công!',
        description: 'Nhận 10 xu! Cây của bạn đang phát triển tốt.',
      });
    }
  };

  // --- Đổi thưởng ---
  const handleExchangeReward = (rewardId: string, points: number, title: string) => {
    if (state.userPoints < points) {
      toast({
        title: 'Không đủ xu!',
        description: `Bạn cần ${points} xu để đổi phần thưởng này.`,
        variant: 'destructive',
      });
      return;
    }

    dispatch({ type: 'EXCHANGE_REWARD', payload: { rewardId, points } });
    toast({
      title: '🎁 Đổi thưởng thành công!',
      description: `Bạn đã đổi "${title}". Phần thưởng sẽ được gửi qua email.`,
    });
  };

  // --- Tính kích thước cây ---
  const getTreeSize = () => {
    const progress = state.treeGame.progress;
    if (progress < 25) return { size: 'w-12 h-12', color: 'text-green-400' };
    if (progress < 50) return { size: 'w-16 h-16', color: 'text-green-500' };
    if (progress < 75) return { size: 'w-20 h-20', color: 'text-green-600' };
    return { size: 'w-24 h-24', color: 'text-green-700' };
  };

  const treeStyle = getTreeSize();
  const canWater = state.treeGame.lastWaterDate !== new Date().toDateString();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Trophy className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Hoàn thành thử thách nhận xu ngay</h1>
          <p className="text-muted-foreground">
            Hoàn thành thử thách, chăm sóc cây để nhận xu và đổi thưởng
          </p>
        </div>
        <div className="ml-auto">
          <Badge variant="secondary" className="text-lg px-3 py-1">
            <Star className="w-4 h-4 mr-1" />
            {state.userPoints} xu
          </Badge>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="tree" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="tree">Cây của tôi</TabsTrigger>
          <TabsTrigger value="challenges">Thử thách</TabsTrigger>
          <TabsTrigger value="rewards">Đổi thưởng</TabsTrigger>
        </TabsList>

        {/* Tab Tree */}
        <TabsContent value="tree" className="space-y-6">
          <Card className="relative overflow-hidden">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <TreePine className="w-6 h-6" />
                Cây cấp {state.treeGame.level}
              </CardTitle>
              <CardDescription>
                Đã tưới {state.treeGame.waterCount} lần • Tổng {state.treeGame.totalPoints} xu từ việc tưới cây
              </CardDescription>
            </CardHeader>

            <CardContent className="text-center space-y-6">
              <div className="flex justify-center">
                <TreePine
                  className={`${treeStyle.size} ${treeStyle.color} transition-all duration-300`}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Tiến độ phát triển</span>
                  <span className="font-medium">{state.treeGame.progress}%</span>
                </div>
                <Progress value={state.treeGame.progress} className="h-3" />
                <p className="text-xs text-muted-foreground">Cây sẽ lên cấp mới khi đạt 100%</p>
              </div>

              <Button onClick={handleWaterTree} disabled={!canWater} size="lg" className="w-full">
                <Droplets className="w-5 h-5 mr-2" />
                {canWater ? 'Tưới cây (+10 xu)' : 'Đã tưới hôm nay'}
              </Button>

              {!canWater && (
                <p className="text-sm text-muted-foreground">
                  Quay lại vào ngày mai để tiếp tục tưới cây
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5" />
                Cách nhận xu
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>• Tưới cây mỗi ngày: +10 xu</p>
              <p>• Hoàn thành thử thách tiết kiệm 1 triệu: +200 xu</p>
              <p>• Hoàn thành thử thách chi tiêu dưới 4 triệu: +150 xu</p>
              <p>• Hoàn thành thử thách giải trí dưới 500k: +120 xu</p>
              <p>• Ghi nhận ít nhất 30 giao dịch: +150 xu</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Challenges */}
        <TabsContent value="challenges" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {state.challenges.map((challenge: any) => {
              const IconComponent = iconMap[challenge.icon as keyof typeof iconMap] || Target;
              const currentAmount = calculateChallengeProgress(challenge);

              const progress =
                challenge.type === 'save'
                  ? Math.min(100, (currentAmount / challenge.targetAmount!) * 100)
                  : challenge.type === 'transaction_count'
                  ? Math.min(100, (currentAmount / challenge.targetAmount!) * 100)
                  : Math.min(100, ((challenge.targetAmount! - currentAmount) / challenge.targetAmount!) * 100);

              const isCompleted =
                challenge.type === 'save'
                  ? currentAmount >= challenge.targetAmount!
                  : challenge.type === 'transaction_count'
                  ? currentAmount >= challenge.targetAmount!
                  : currentAmount <= challenge.targetAmount!;

              return (
                <Card
                  key={challenge.id}
                  className={`relative overflow-hidden ${isCompleted ? 'ring-2 ring-primary' : ''}`}
                >
                  {isCompleted && (
                    <div className="absolute top-4 right-4">
                      <Badge variant="default" className="bg-primary">
                        <Trophy className="w-3 h-3 mr-1" />
                        Hoàn thành
                      </Badge>
                    </div>
                  )}

                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <IconComponent className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg">{challenge.title}</CardTitle>
                        <CardDescription className="mt-1">{challenge.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Tiến độ</span>
                        <span className="font-medium">{progress.toFixed(1)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />

                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>
                          {challenge.type === 'save'
                            ? `Đã tiết kiệm: ${currentAmount.toLocaleString('vi-VN')}đ`
                            : challenge.type === 'transaction_count'
                            ? `Đã ghi: ${currentAmount} giao dịch`
                            : `Đã chi: ${currentAmount.toLocaleString('vi-VN')}đ`}
                        </span>
                        <span>
                          {challenge.type === 'transaction_count'
                            ? `Mục tiêu: ${challenge.targetAmount} giao dịch`
                            : `Mục tiêu: ${challenge.targetAmount?.toLocaleString('vi-VN')}đ`}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Gift className="w-4 h-4 text-primary" />
                        <span className="font-medium text-primary">{challenge.reward}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Store className="w-4 h-4" />
                        <span>Đối tác: {challenge.partner}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>Hạn: {new Date(challenge.deadline).toLocaleDateString('vi-VN')}</span>
                      </div>
                    </div>

                    {isCompleted && !challenge.isCompleted && (
                      <Button
                        onClick={() =>
                          handleClaimReward(challenge.id, challenge.title, challenge.rewardPoints)
                        }
                        className="w-full"
                      >
                        <Trophy className="w-4 h-4 mr-2" />
                        Nhận {challenge.rewardPoints} xu
                      </Button>
                    )}

                    {challenge.isCompleted && (
                      <Button variant="secondary" className="w-full" disabled>
                        <Trophy className="w-4 h-4 mr-2" />
                        Đã nhận thưởng
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Tab Rewards */}
        <TabsContent value="rewards" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {state.rewardItems.map((reward: any) => {
              const IconComponent = rewardIconMap[reward.icon as keyof typeof rewardIconMap] || Gift;
              const canExchange = state.userPoints >= reward.points;

              return (
                <Card key={reward.id} className={`${!canExchange ? 'opacity-60' : ''}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <IconComponent className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg">{reward.title}</CardTitle>
                        <CardDescription className="mt-1">{reward.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-amber-500" />
                        <span className="font-medium">{reward.points} xu</span>
                      </div>
                      <Badge variant="outline">{reward.partner}</Badge>
                    </div>

                    <Button
                      onClick={() => handleExchangeReward(reward.id, reward.points, reward.title)}
                      disabled={!canExchange}
                      className="w-full"
                      variant={canExchange ? 'default' : 'secondary'}
                    >
                      <Gift className="w-4 h-4 mr-2" />
                      {canExchange ? 'Đổi thưởng' : `Cần ${reward.points - state.userPoints} xu nữa`}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
