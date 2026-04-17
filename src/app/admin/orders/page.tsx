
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
  CardHeader 
} from '@/components/ui/card';
import { format } from 'date-fns';
import { ShoppingBag, Search, Filter, Eye, Package, Phone, MapPin, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { Order, OrderStatus } from '@/lib/types';
import { toast } from '@/hooks/use-toast';
import Image from 'next/image';

export default function AdminOrdersPage() {
  const db = useFirestore();
  const { isAdmin, isLoading: isAuthLoading, isSynced } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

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
      order.shippingAddress?.city?.toLowerCase().includes(searchTerm.toLowerCase())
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
        <h1 className="text-3xl font-bold tracking-tight">Orders Management</h1>
        <p className="text-sm text-muted-foreground">Monitor and update customer order statuses and logistics.</p>
      </div>

      <Card className="border-none shadow-sm overflow-hidden bg-card/50">
        <CardHeader className="pb-4 bg-muted/20">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative flex-1 w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by ID, Customer, Phone, or City..." 
                className="pl-9 h-10 bg-background"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto ml-auto">
              <Button variant="outline" size="sm" className="gap-2 h-10">
                <Filter className="h-4 w-4" />
                Filter
              </Button>
              <Badge variant="secondary" className="h-10 px-4 flex items-center gap-2 font-bold">
                Total: {orders?.length || 0}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-24 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="font-bold">Syncing Order Stream...</p>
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
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead className="font-bold">Order Details</TableHead>
                    <TableHead className="font-bold">Customer</TableHead>
                    <TableHead className="font-bold bg-primary/5">Shipping Address</TableHead>
                    <TableHead className="font-bold">Items</TableHead>
                    <TableHead className="font-bold">Total</TableHead>
                    <TableHead className="font-bold">Status</TableHead>
                    <TableHead className="text-right font-bold">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-muted/30 transition-colors group">
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="font-mono text-[10px] font-black text-primary uppercase">
                            #{order.id.slice(-8).toUpperCase()}
                          </span>
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            {order.createdAt ? format(new Date(order.createdAt), 'MMM dd, HH:mm') : 'N/A'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-sm font-bold">
                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                            {order.shippingAddress?.fullName || 'Guest'}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-primary font-bold">
                            <Phone className="h-3 w-3" />
                            {order.shippingAddress?.phone || 'No phone'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="bg-primary/[0.02]">
                        <div className="flex gap-2 max-w-[220px]">
                          <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <div className="flex flex-col leading-tight">
                            <span className="text-[11px] font-bold">
                              {order.shippingAddress?.address}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pin}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex -space-x-2">
                          {order.items?.slice(0, 3).map((item, idx) => (
                            <div key={idx} className="relative h-7 w-7 rounded-full border-2 border-background bg-muted overflow-hidden">
                              {item.imageUrl ? (
                                <Image src={item.imageUrl} alt="" fill className="object-cover" />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center">
                                  <Package className="h-3 w-3 text-muted-foreground/30" />
                                </div>
                              )}
                            </div>
                          ))}
                          {order.items && order.items.length > 3 && (
                            <div className="h-7 w-7 rounded-full border-2 border-background bg-secondary flex items-center justify-center text-[10px] font-bold">
                              +{order.items.length - 3}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-black text-sm">
                        ₹{order.totalAmount?.toLocaleString('en-IN') || 0}
                      </TableCell>
                      <TableCell>
                        <Select 
                          defaultValue={order.status} 
                          onValueChange={(val) => handleStatusChange(order.id, val as OrderStatus)}
                        >
                          <SelectTrigger className="w-[120px] h-8 text-[10px] font-black uppercase">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="processing">Processing</SelectItem>
                            <SelectItem value="shipped">Shipped</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled" className="text-destructive font-bold">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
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
