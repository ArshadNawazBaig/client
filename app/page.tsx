'use client';

import { useEffect, useState } from 'react';
import { useAtom } from 'jotai';
import { motion, Variants } from 'framer-motion';
import { customersAtom, loansAtom, isLoadingAtom } from '@/store/atoms';
import { getCustomers, getLoans } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, CreditCard, Activity, TrendingUp } from 'lucide-react';
import { currencyAtom, currencySymbols } from '@/store/settingsAtom';
import { formatCompactNumber } from '@/lib/utils';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

// Animation Variants - Kept simple for clean feel
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { type: 'spring', stiffness: 100 }
  }
};

export default function Dashboard() {
  const [customers, setCustomers] = useAtom(customersAtom);
  const [loans, setLoans] = useAtom(loansAtom);
  const [, setIsLoading] = useAtom(isLoadingAtom);
  const [currency] = useAtom(currencyAtom);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [customersData, loansData] = await Promise.all([
          getCustomers(),
          getLoans(),
        ]);
        setCustomers(customersData);
        setLoans(loansData);
      } catch (error) {
        console.error('Failed to fetch data', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [setCustomers, setLoans, setIsLoading]);

  if (!mounted) return null;

  // Calculations
  const totalCustomers = customers.length;
  const activeLoans = loans.filter((loan) => loan.status === 'Active').length;
  const totalLoanAmount = loans.reduce((sum, loan) => sum + loan.amount, 0);
  const totalInterestEarned = loans.reduce((sum, loan) => sum + (loan.totalAmount - loan.amount), 0);

  // Chart Data
  const loanStatusData = [
    { name: 'Active', value: activeLoans },
    { name: 'Paid', value: loans.filter((l) => l.status === 'Paid').length },
    { name: 'Overdue', value: loans.filter((l) => l.status === 'Overdue').length },
  ];

  // Colors adapted for Light Theme - Professional Palette
  const COLORS = ['#6366F1', '#10B981', '#EF4444']; // Indigo, Emerald, Red

  // Calculate monthly distribution
  const monthlyDataMap = new Map();
  loans.forEach(loan => {
    const date = new Date(loan.startDate);
    const key = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
    if (!monthlyDataMap.has(key)) {
      monthlyDataMap.set(key, { name: key, total: 0 });
    }
    monthlyDataMap.get(key).total += loan.amount;
  });
  const monthlyData = Array.from(monthlyDataMap.values()).sort((a, b) => {
      return new Date(a.name).getTime() - new Date(b.name).getTime();
  });

  return (
    <motion.div 
      className="p-8 space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h2>
        <div className="text-slate-500 text-sm font-medium">Overview of your lending portfolio</div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { title: 'Total Customers', icon: Users, value: totalCustomers, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { title: 'Active Loans', icon: Activity, value: activeLoans, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { title: 'Total Disbursed', icon: CreditCard, value: `${currencySymbols[currency]}${formatCompactNumber(totalLoanAmount)}`, color: 'text-violet-600', bg: 'bg-violet-50' },
          { title: 'Projected Interest', icon: TrendingUp, value: `${currencySymbols[currency]}${formatCompactNumber(totalInterestEarned)}`, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map((item, index) => (
          <motion.div key={index} variants={itemVariants}>
            <Card className="northspex-card border-none">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">{item.title}</CardTitle>
                <div className={`p-2 rounded-full ${item.bg}`}>
                   <item.icon className={`h-4 w-4 ${item.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{item.value}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <motion.div 
          className="col-span-4" 
          variants={itemVariants}
        >
          <Card className="northspex-card border-none h-full">
            <CardHeader>
              <CardTitle className="text-slate-900">Loan Trends</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis 
                        dataKey="name" 
                        stroke="#64748B" 
                        tick={{ fill: '#64748B', fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis 
                        stroke="#64748B" 
                        tick={{ fill: '#64748B', fontSize: 12 }}
                        tickFormatter={(value) => `${currencySymbols[currency]}${formatCompactNumber(value)}`}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', color: '#1E293B', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        itemStyle={{ color: '#6366F1' }}
                        formatter={(value: any) => {
                          const num = Array.isArray(value) ? Number(value[0]) : Number(value);
                          return [`${currencySymbols[currency]}${formatCompactNumber(num || 0)}`, 'Total'];
                        }}
                    />
                    <Area 
                        type="monotone" 
                        dataKey="total" 
                        stroke="#6366F1" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorTotal)" 
                        activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div 
          className="col-span-3"
          variants={itemVariants}
        >
          <Card className="northspex-card border-none h-full">
            <CardHeader>
              <CardTitle className="text-slate-900">Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={loanStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {loanStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                         contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', color: '#1E293B', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        iconType="circle"
                        formatter={(value) => <span className="text-slate-600 font-medium ml-1">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Text for Donut Chart Effect */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none pb-8">
                    <div className="text-4xl font-bold text-slate-900">{activeLoans}</div>
                    <div className="text-sm text-slate-500 font-medium">Active</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
