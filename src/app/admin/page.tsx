
"use client"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MOCK_PRODUCTS } from '@/lib/mock-data';
import { TrendingUp, TrendingDown, Users, Package, ShoppingCart, DollarSign } from 'lucide-react';
import { 
  Bar, 
  BarChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip as ChartTooltip,
  Line,
  LineChart
} from 'recharts';

const data = [
  { name: 'Mon', total: 4500 },
  { name: 'Tue', total: 5200 },
  { name: 'Wed', total: 4800 },
  { name: 'Thu', total: 6100 },
  { name: 'Fri', total: 5900 },
  { name: 'Sat', total: 8200 },
  { name: 'Sun', total: 7500 },
];

export default function AdminDashboard() {
  const stats = [
    { 
      label: 'Total Revenue', 
      value: '₹42,500', 
      icon: DollarSign, 
      color: 'text-primary',
      trend: '+12.5%',
      isPositive: true
    },
    { 
      label: 'Active Products', 
      value: MOCK_PRODUCTS.length.toString(), 
      icon: Package, 
      color: 'text-blue-500',
      trend: '+2 new',
      isPositive: true
    },
    { 
      label: 'New Orders', 
      value: '18', 
      icon: ShoppingCart, 
      color: 'text-orange-500',
      trend: '+15%',
      isPositive: true
    },
    { 
      label: 'Customer Base', 
      value: '1,240', 
      icon: Users, 
      color: 'text-green-500',
      trend: '-2.4%',
      isPositive: false
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none shadow-sm overflow-hidden bg-card/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-lg bg-background border ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div className={`flex items-center gap-1 text-xs font-bold ${stat.isPositive ? 'text-green-600' : 'text-destructive'}`}>
                  {stat.isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {stat.trend}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                <h3 className="text-2xl font-bold">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <Card className="lg:col-span-2 border-none shadow-sm">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                <ChartTooltip />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold text-xs">
                      #{1024 + i}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold">Order #{1024 + i}</span>
                      <span className="text-xs text-muted-foreground">2 mins ago</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-bold">₹1,299</span>
                    <span className="text-[10px] uppercase font-bold text-green-600">Paid</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
