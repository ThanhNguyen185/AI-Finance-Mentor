import React, { createContext, useContext, useReducer, ReactNode } from 'react';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
  date: string;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  category: string;
  deadline: string;
  icon: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'save' | 'spend_less' | 'transaction_count';
  targetAmount?: number;
  currentAmount: number;
  reward: string;
  rewardPoints: number;
  partner?: string;
  deadline: string;
  isCompleted: boolean;
  icon: string;
}

export interface TreeGame {
  level: number;
  waterCount: number;
  totalPoints: number;
  lastWaterDate: string;
  progress: number;
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  points: number;
  partner: string;
  icon: string;
}

interface FinanceState {
  transactions: Transaction[];
  goals: Goal[];
  challenges: Challenge[];
  treeGame: TreeGame;
  userPoints: number;
  rewardItems: RewardItem[];
}

type FinanceAction = 
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'ADD_GOAL'; payload: Goal }
  | { type: 'UPDATE_GOAL'; payload: { id: string; currentAmount: number } }
  | { type: 'ADD_CHALLENGE'; payload: Challenge }
  | { type: 'COMPLETE_CHALLENGE'; payload: { id: string; points: number } }
  | { type: 'WATER_TREE' }
  | { type: 'EXCHANGE_REWARD'; payload: { rewardId: string; points: number } };

const initialState: FinanceState = {
  transactions: [
    { id: '1', description: 'Mua sắm tại BigC', amount: 450000, category: 'shopping', type: 'expense', date: '2024-01-15' },
    { id: '2', description: 'Lương tháng 1', amount: 15000000, category: 'salary', type: 'income', date: '2024-01-01' },
    { id: '3', description: 'Ăn trưa', amount: 120000, category: 'food', type: 'expense', date: '2024-01-14' },
    { id: '4', description: 'Xăng xe', amount: 300000, category: 'transport', type: 'expense', date: '2024-01-13' },
  ],
  goals: [
    { id: '1', title: 'Mua nhà', targetAmount: 500000000, currentAmount: 340000000, category: 'house', deadline: '2026-12-31', icon: 'home' },
    { id: '2', title: 'Mua xe', targetAmount: 800000000, currentAmount: 120000000, category: 'car', deadline: '2025-06-30', icon: 'car' },
  ],
  challenges: [
    { 
      id: '1', 
      title: 'Tiết kiệm 1 triệu trong 1 tháng',
      description: 'Hãy tiết kiệm được 1 triệu VNĐ trong tháng này để nhận 200 xu',
      type: 'save',
      targetAmount: 1000000,
      currentAmount: 0,
      reward: '200 xu',
      rewardPoints: 200,
      partner: 'Finance Mentor',
      deadline: '2024-02-29',
      isCompleted: false,
      icon: 'piggy-bank'
    },
    { 
      id: '2', 
      title: 'Chi tiêu ít hơn 4 triệu trong 1 tháng',
      description: 'Kiểm soát chi tiêu dưới 4 triệu VNĐ trong tháng này để nhận 150 xu',
      type: 'spend_less',
      targetAmount: 4000000,
      currentAmount: 0,
      reward: '150 xu',
      rewardPoints: 150,
      partner: 'Finance Mentor',
      deadline: '2024-02-29',
      isCompleted: false,
      icon: 'target'
    },
    { 
      id: '3', 
      title: 'Chi tiêu cho giải trí không quá 500k',
      description: 'Kiểm soát chi tiêu giải trí dưới 500k trong tháng này để nhận 120 xu',
      type: 'spend_less',
      targetAmount: 500000,
      currentAmount: 0,
      reward: '120 xu',
      rewardPoints: 120,
      partner: 'Finance Mentor',
      deadline: '2024-02-29',
      isCompleted: false,
      icon: 'gamepad'
    },
    { 
      id: '4', 
      title: 'Ghi nhận ít nhất 30 giao dịch',
      description: 'Ghi lại ít nhất 30 giao dịch trong tháng để nhận 150 xu',
      type: 'transaction_count',
      targetAmount: 30,
      currentAmount: 0,
      reward: '150 xu',
      rewardPoints: 150,
      partner: 'Finance Mentor',
      deadline: '2024-02-29',
      isCompleted: false,
      icon: 'target'
    }
  ],
  treeGame: {
    level: 1,
    waterCount: 0,
    totalPoints: 0,
    lastWaterDate: '',
    progress: 0
  },
  userPoints: 0,
  rewardItems: [
    { 
      id: '1', 
      title: 'Voucher Coopmart 30%', 
      description: 'Giảm giá 30% cho đơn hàng từ 500K', 
      points: 250, 
      partner: 'Coopmart',
      icon: 'store'
    },
    { 
      id: '2', 
      title: '1 vé xem phim tại CGV', 
      description: 'Vé xem phim tại CGV', 
      points: 200, 
      partner: 'CGV',
      icon: 'film'
    },
    { 
      id: '3', 
      title: 'Voucher Emart 100K', 
      description: 'Voucher mua sắm Emart trị giá 100K', 
      points: 500, 
      partner: 'Emart',
      icon: 'shopping-bag'
    },
    { 
      id: '4', 
      title: 'Voucher Circle K 15%', 
      description: 'Giảm giá 15% cho đơn hàng từ 50K', 
      points: 150, 
      partner: 'Circle K',
      icon: 'store'
    }
  ]
};

const financeReducer = (state: FinanceState, action: FinanceAction): FinanceState => {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions]
      };
    case 'ADD_GOAL':
      return {
        ...state,
        goals: [...state.goals, action.payload]
      };
    case 'UPDATE_GOAL':
      return {
        ...state,
        goals: state.goals.map(goal => 
          goal.id === action.payload.id 
            ? { ...goal, currentAmount: action.payload.currentAmount }
            : goal
        )
      };
    case 'ADD_CHALLENGE':
      return {
        ...state,
        challenges: [...state.challenges, action.payload]
      };
    case 'COMPLETE_CHALLENGE':
      return {
        ...state,
        challenges: state.challenges.map(challenge =>
          challenge.id === action.payload.id
            ? { ...challenge, isCompleted: true }
            : challenge
        ),
        userPoints: state.userPoints + action.payload.points
      };
    case 'WATER_TREE':
      const today = new Date().toDateString();
      const canWater = state.treeGame.lastWaterDate !== today;
      const newProgress = canWater 
        ? Math.min(100, state.treeGame.progress + 10)
        : state.treeGame.progress;
      const levelUp = newProgress >= 100;
      
      return {
        ...state,
        treeGame: {
          ...state.treeGame,
          waterCount: canWater ? state.treeGame.waterCount + 1 : state.treeGame.waterCount,
          progress: levelUp ? 0 : newProgress,
          level: levelUp ? state.treeGame.level + 1 : state.treeGame.level,
          lastWaterDate: canWater ? today : state.treeGame.lastWaterDate,
          totalPoints: canWater ? state.treeGame.totalPoints + 10 : state.treeGame.totalPoints
        },
        userPoints: canWater ? state.userPoints + 10 : state.userPoints
      };
    case 'EXCHANGE_REWARD':
      return {
        ...state,
        userPoints: state.userPoints - action.payload.points
      };
    default:
      return state;
  }
};

const FinanceContext = createContext<{
  state: FinanceState;
  dispatch: React.Dispatch<FinanceAction>;
} | null>(null);

export const FinanceProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(financeReducer, initialState);

  return (
    <FinanceContext.Provider value={{ state, dispatch }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};

// Utility functions
export const calculateBalance = (transactions: Transaction[]): number => {
  return transactions.reduce((balance, transaction) => {
    return transaction.type === 'income' 
      ? balance + transaction.amount 
      : balance - transaction.amount;
  }, 0);
};

export const calculateMonthlyIncome = (transactions: Transaction[]): number => {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  return transactions
    .filter(t => {
      const date = new Date(t.date);
      return t.type === 'income' && 
             date.getMonth() === currentMonth && 
             date.getFullYear() === currentYear;
    })
    .reduce((sum, t) => sum + t.amount, 0);
};

export const calculateMonthlyExpenses = (transactions: Transaction[]): number => {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  return transactions
    .filter(t => {
      const date = new Date(t.date);
      return t.type === 'expense' && 
             date.getMonth() === currentMonth && 
             date.getFullYear() === currentYear;
    })
    .reduce((sum, t) => sum + t.amount, 0);
};