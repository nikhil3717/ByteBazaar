
"use client"

import { useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { format } from 'date-fns';
import { ShoppingBag, Search, Filter, Eye, Package, Phone } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { Order, OrderStatus } from '@/lib/types';
import { toast } from '@/hooks/use-toast';
import Image from 'next/image';

export default function AdminOrdersPage() {
  const db = useFirestore();
  const { isAdmin, isLoading: isAuthLoading, isSynced } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  // Real-time query guarded by admin verification to prevent permission errors
  const ordersQuery = useMemoFirebase(() => {
    if (isAuthLoading || !isAdmin || !isSynced) return null;
    return query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  }, [db, isAdmin, isAuthLoading, isSynced]);

  const { data: orders, isLoading: isOrdersLoading } = useCollection<Order>(ordersQuery);

  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    return orders.filter(order => 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shippingAddress?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shippingAddress?.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.status.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [orders, searchTerm]);

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    const orderRef = doc(db, 'orders', orderId);
    updateDocumentNonBlocking(orderRef, { status: newStatus });
    
    toast({
      title: "Status Updated",
      description: `Order #${orderId.slice(-6).toUpperCase()} is now ${newStatus}.`,
    });
  };

  const isLoading = isAuthLoading || isOrdersLoading || !isSynced;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Orders Management</h1>
        <p className="text-sm text-muted-foreground">Monitor and update customer order statuses in real-time.</p>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative flex-1 w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by Order ID, Customer, or Phone..." 
                className="pl-9 h-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button variant="outline" size="icon" className="h-10 w-10">
                <Filter className="h-4 w-4" />
              </Button>
              <Badge variant="secondary" className="h-10 px-4 flex items-center gap-2">
                Total Orders: {orders?.length || 0}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-24 text-center">
              <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-muted-foreground font-medium">Syncing order data...</p>
              </div>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-24 text-center flex flex-col items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground/50">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-muted-foreground font-medium">No orders found.</p>
            </div>
          ) : (
            <div className="rounded-xl border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-bold">Order Details</TableHead>
                    <TableHead className="font-bold">Items</TableHead>
                    <TableHead className="font-bold">Customer</TableHead>
                    <TableHead className="font-bold">Total</TableHead>
                    <TableHead className="font-bold">Status</TableHead>
                    <TableHead className="text-right font-bold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="font-mono text-xs font-bold text-primary">
                            #{order.id.slice(-8).toUpperCase()}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {order.createdAt ? format(new Date(order.createdAt), 'MMM dd, HH:mm') : 'N/A'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-2 min-w-[200px]">
                          {order.items?.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <div className="relative h-8 w-8 rounded overflow-hidden border bg-muted flex-shrink-0">
                                {item.imageUrl ? (
                                  <Image 
                                    src={item.imageUrl} 
                                    alt={item.name} 
                                    fill 
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="h-full w-full flex items-center justify-center">
                                    <Package className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                )}
                              </div>
                              <div className="flex flex-col leading-tight">
                                <span className="text-xs font-bold line-clamp-1">{item.name}</span>
                                <span className="text-[10px] text-muted-foreground">Qty: {item.quantity}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="font-bold text-sm">{order.shippingAddress?.fullName || 'Guest'}</span>
                          <div className="flex items-center gap-1.5 text-xs text-primary font-medium">
                            <Phone className="h-3 w-3" />
                            {order.shippingAddress?.phone || 'No phone'}
                          </div>
                          <span className="text-[10px] text-muted-foreground truncate w-40 leading-tight">
                            {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pin}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold">
                        ₹{order.totalAmount?.toLocaleString('en-IN') || 0}
                      </TableCell>
                      <TableCell>
                        <Select 
                          defaultValue={order.status} 
                          onValueChange={(val) => handleStatusChange(order.id, val as OrderStatus)}
                        >
                          <SelectTrigger className="w-[130px] h-9 text-xs font-bold capitalize">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="processing">Processing</SelectItem>
                            <SelectItem value="shipped">Shipped</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled" className="text-destructive">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="hover:text-primary">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
