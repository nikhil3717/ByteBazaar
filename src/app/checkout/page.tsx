
"use client"

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Package, Truck, CreditCard, ChevronLeft, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import Link from 'next/link';
import type { Product } from '@/lib/types';

export default function CheckoutPage() {
  const router = useRouter();
  const db = useFirestore();
  const { items, clearCart } = useCart();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  // Fetch real products for checkout details
  const productsQuery = useMemoFirebase(() => query(collection(db, 'products')), [db]);
  const { data: allProducts, isLoading: isProductsLoading } = useCollection<Product>(productsQuery);

  const cartDetails = useMemo(() => {
    if (!allProducts || items.length === 0) return [];
    return items.map(item => {
      const product = allProducts.find(p => p.id === item.productId);
      return product ? { ...product, quantity: item.quantity } : null;
    }).filter((item): item is (Product & { quantity: number }) => item !== null);
  }, [allProducts, items]);

  const subtotal = cartDetails.reduce((acc, item) => acc + (item.price || 0) * (item.quantity || 0), 0);
  const tax = subtotal * 0.18;
  const shipping = subtotal > 1000 || subtotal === 0 ? 0 : 99;
  const total = subtotal + tax + shipping;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || cartDetails.length === 0) return;
    
    setIsProcessing(true);
    
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    
    const orderData = {
      userId: user.id, 
      totalAmount: total,
      status: 'pending',
      createdAt: new Date().toISOString(),
      shippingAddress: {
        fullName: formData.get('fullName')?.toString() || '',
        address: formData.get('address')?.toString() || '',
        city: formData.get('city')?.toString() || '',
        state: formData.get('state')?.toString() || '',
        pin: formData.get('pin')?.toString() || '',
        phone: formData.get('phone')?.toString() || '',
      },
      items: cartDetails.map(item => ({
        productId: item.id || '',
        name: item.name || '',
        price: item.price || 0,
        quantity: item.quantity || 0,
        weight: item.weight || 0,
        weightUnit: item.weightUnit || 'grams',
        imageUrl: item.imageUrls?.[0] || ''
      }))
    };

    const ordersRef = collection(db, 'orders');
    addDocumentNonBlocking(ordersRef, orderData);

    // Optimistic success
    setTimeout(() => {
      clearCart();
      setIsProcessing(false);
      toast({
        title: "Order Placed Successfully",
        description: "Your order has been sent to our team for processing.",
      });
      router.push('/orders');
    }, 1500);
  };

  if (isProductsLoading) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Preparing your order summary...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
       <div className="container mx-auto px-4 py-24 text-center">
         <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
         <Link href="/"><Button>Go Shopping</Button></Link>
       </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
        <ChevronLeft className="h-4 w-4" />
        Back to Cart
      </Link>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form id="checkout-form" onSubmit={handlePlaceOrder} className="flex flex-col gap-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-primary" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2 col-span-full">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input name="fullName" id="fullName" placeholder="John Doe" required defaultValue={user?.name} />
                </div>
                <div className="space-y-2 col-span-full">
                  <Label htmlFor="address">Address</Label>
                  <Input name="address" id="address" placeholder="123 Main St, Suite 456" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input name="city" id="city" placeholder="Mumbai" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input name="state" id="state" placeholder="Maharashtra" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pin">PIN Code</Label>
                  <Input name="pin" id="pin" placeholder="400001" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input name="phone" id="phone" placeholder="+91 98765 43210" required />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg border-2 border-primary bg-primary/5 flex items-center gap-3">
                  <div className="h-5 w-5 rounded-full border-4 border-primary" />
                  <div>
                    <p className="font-bold">Cash on Delivery (COD)</p>
                    <p className="text-sm text-muted-foreground">Pay when your items arrive</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        </div>

        <div>
          <Card className="sticky top-24 border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="max-h-60 overflow-y-auto space-y-4 pr-2">
                {cartDetails.map((item) => (
                  <div key={item.id} className="flex justify-between items-center gap-4">
                    <div className="flex-1">
                      <p className="font-bold text-sm line-clamp-1">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-bold text-sm">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>GST (18%)</span>
                  <span>₹{tax.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-primary">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <Button 
                form="checkout-form" 
                className="w-full h-14 text-lg font-bold mt-4"
                disabled={isProcessing}
              >
                {isProcessing ? 'Processing...' : 'Place Order'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
