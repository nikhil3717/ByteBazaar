
"use client"

import { useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Users, ShoppingCart, DollarSign, Clock } from 'lucide-react';
import { 
  Bar, 
  BarChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip as ChartTooltip,
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const db = useFirestore();
  const { isAdmin, isLoading: isAuthLoading, isSynced } = useAuth();
  
  // Guard query with isSynced to prevent early permission errors
  const ordersQuery = useMemoFirebase(() => {
    if (isAuthLoading || !isAdmin || !isSynced) return null;
    return query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100));
  }, [db, isAdmin, isAuthLoading, isSynced]);

  const { data: orders, isLoading: isOrdersLoading } = useCollection(ordersQuery);

  const stats = useMemo(() => {
    if (!orders) return [];
    
    const totalRevenue = orders.reduce((acc, order) => acc + (order.totalAmount || 0), 0);
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    
    return [
      { 
        label: 'Total Revenue', 
        value: `₹${totalRevenue.toLocaleString('en-IN')}`, 
        icon: DollarSign, 
        color: 'text-primary',
        trend: '+12.5%',
        isPositive: true
      },
      { 
        label: 'Total Orders', 
        value: orders.length.toString(), 
        icon: ShoppingCart, 
        color: 'text-blue-500',
        trend: '+5%',
        isPositive: true
      },
      { 
        label: 'Pending Orders', 
        value: pendingOrders.toString(), 
        icon: Clock, 
        color: 'text-orange-500',
        trend: 'Priority',
        isPositive: true
      },
      { 
        label: 'Customer Base', 
        value: 'Real-time', 
        icon: Users, 
        color: 'text-green-500',
        trend: 'Growing',
        isPositive: true
      },
    ];
  }, [orders]);

  const chartData = useMemo(() => {
    // Group last 7 days roughly for chart (Mock data for visualization)
    return [
      { name: 'Mon', total: 4500 },
      { name: 'Tue', total: 5200 },
      { name: 'Wed', total: 4800 },
      { name: 'Thu', total: 6100 },
      { name: 'Fri', total: 5900 },
      { name: 'Sat', total: 8200 },
      { name: 'Sun', total: 7500 },
    ];
  }, []);

  if (isAuthLoading || !isSynced || (isOrdersLoading && !orders)) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
      </div>
    );
  }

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
              <BarChart data={chartData}>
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
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {orders?.slice(0, 6).map((order) => (
                <div key={order.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold text-[10px] p-1">
                      NEW
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold truncate w-32">
                        {order.shippingAddress?.fullName || 'Customer'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {order.createdAt ? format(new Date(order.createdAt), 'HH:mm') : 'Just now'}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-bold">₹{order.totalAmount?.toLocaleString('en-IN')}</span>
                    <span className={`text-[10px] uppercase font-bold ${order.status === 'pending' ? 'text-orange-500' : 'text-green-600'}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
              {(!orders || orders.length === 0) && (
                <p className="text-center text-muted-foreground text-sm py-8">No orders yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
