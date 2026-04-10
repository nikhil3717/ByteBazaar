
"use client"

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  Package, 
  ChevronRight, 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XCircle, 
  Trash2, 
  AlertCircle,
  Phone
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import Image from 'next/image';
import type { Order, OrderStatus } from '@/lib/types';
import { toast } from '@/hooks/use-toast';

const StatusIcon = ({ status }: { status: OrderStatus }) => {
  switch (status) {
    case 'pending': return <Clock className="h-4 w-4 text-orange-500" />;
    case 'processing': return <Package className="h-4 w-4 text-blue-500" />;
    case 'shipped': return <Truck className="h-4 w-4 text-primary" />;
    case 'delivered': return <CheckCircle2 className="h-4 w-4 text-green-600" />;
    case 'cancelled': return <XCircle className="h-4 w-4 text-destructive" />;
    default: return <Package className="h-4 w-4" />;
  }
};

const parseDate = (date: any): Date => {
  if (!date) return new Date(0);
  if (typeof date.toDate === 'function') return date.toDate();
  return new Date(date);
};

export default function MyOrdersPage() {
  const { user, isLoading: isAuthLoading, isSynced } = useAuth();
  const router = useRouter();
  const db = useFirestore();
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthLoading && isSynced && !user) {
      router.push('/login');
    }
  }, [user, isAuthLoading, isSynced, router]);

  const ordersQuery = useMemoFirebase(() => {
    if (!user || !isSynced || !user.id) return null;
    return query(
      collection(db, 'orders'),
      where('userId', '==', user.id)
    );
  }, [db, user, isSynced]);

  const { data: rawOrders, isLoading: isOrdersLoading } = useCollection<Order>(ordersQuery);

  const orders = rawOrders?.slice().sort((a, b) => {
    return parseDate(b.createdAt).getTime() - parseDate(a.createdAt).getTime();
  });

  const handleCancelOrder = (orderId: string) => {
    if (!db) return;
    const orderRef = doc(db, 'orders', orderId);
    updateDocumentNonBlocking(orderRef, { status: 'cancelled' });
    toast({
      title: "Order Cancelled",
      description: "Your order has been cancelled successfully.",
    });
  };

  const handleDeleteOrder = (orderId: string) => {
    if (!db) return;
    const orderRef = doc(db, 'orders', orderId);
    deleteDocumentNonBlocking(orderRef);
    setOrderToDelete(null);
    toast({
      title: "Order Deleted",
      description: "The order record has been removed from your history.",
    });
  };

  if (isAuthLoading || !isSynced || (isOrdersLoading && !orders)) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-muted-foreground font-medium animate-pulse">Syncing orders...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-4xl font-headline font-bold">Order History</h1>
        <p className="text-muted-foreground">Manage your purchases, track deliveries, or cancel pending orders.</p>
      </div>

      {!orders || orders.length === 0 ? (
        <Card className="border-dashed border-2 py-12 bg-card/50">
          <CardContent className="flex flex-col items-center text-center gap-6">
            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center text-muted-foreground/50">
              <ShoppingBag className="h-10 w-10" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold">No orders yet</h3>
              <p className="text-muted-foreground max-w-xs">Your purchase history is empty. Start shopping our premium catalog today.</p>
            </div>
            <Link href="/">
              <Button className="rounded-full px-8">Shop Now</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {orders.map((order) => (
            <Card key={order.id} className="overflow-hidden border-none shadow-sm bg-card/50 hover:shadow-md transition-shadow">
              <CardHeader className="pb-4 bg-muted/30">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-bold text-primary uppercase tracking-tighter">
                      Order #{order.id?.slice(-8).toUpperCase() || 'REF-N/A'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {order.createdAt
                        ? format(parseDate(order.createdAt), 'MMMM dd, yyyy')
                        : 'Just now'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="h-8 gap-2 capitalize bg-background font-bold">
                      <StatusIcon status={order.status} />
                      {order.status}
                    </Badge>
                    <p className="text-lg font-bold text-primary">₹{(order.totalAmount || 0).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex flex-col gap-4">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 rounded overflow-hidden border bg-muted flex-shrink-0">
                            {item.imageUrl ? (
                              <Image
                                src={item.imageUrl}
                                alt={item.name}
                                fill
                                className="object-cover"
                                sizes="48px"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center">
                                <Package className="h-6 w-6 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-bold line-clamp-1">{item.name}</p>
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <p className="text-sm font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                    ))}
                  </div>

                  <Separator className="my-6" />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Delivery Details</p>
                      <p className="text-sm font-medium">{order.shippingAddress?.fullName || user.name}</p>
                      <div className="flex items-center gap-1.5 text-xs text-primary font-medium py-1">
                        <Phone className="h-3.3 w-3.5" />
                        {order.shippingAddress?.phone}
                      </div>
                      <p className="text-xs text-muted-foreground truncate w-48 sm:w-64">
                        {order.shippingAddress?.address}, {order.shippingAddress?.city}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {order.status === 'pending' && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-destructive border-destructive/20 hover:bg-destructive/10 gap-2"
                          onClick={() => handleCancelOrder(order.id)}
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel
                        </Button>
                      )}
                      {(order.status === 'cancelled' || order.status === 'delivered') && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-muted-foreground hover:text-destructive gap-2"
                          onClick={() => setOrderToDelete(order.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </Button>
                      )}
                      <Button variant="outline" size="sm" className="gap-2 group">
                        Details
                        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!orderToDelete} onOpenChange={(open) => !open && setOrderToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Delete order record?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will remove this order from your history permanently. This action cannot be reversed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Record</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => orderToDelete && handleDeleteOrder(orderToDelete)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
