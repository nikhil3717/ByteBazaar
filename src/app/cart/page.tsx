"use client"

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Package, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { AuthPromptDialog } from '@/components/auth/AuthPromptDialog';
import type { Product } from '@/lib/types';

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, removeItem, updateQuantity } = useCart();
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const db = useFirestore();

  // Fetch real products from Firestore to resolve prices and details - essential for security and accuracy
  const productsQuery = useMemoFirebase(() => query(collection(db, 'products')), [db]);
  const { data: allProducts, isLoading: isProductsLoading } = useCollection<Product>(productsQuery);

  const cartDetails = useMemo(() => {
    if (!allProducts || items.length === 0) return [];
    
    return items.map(cartItem => {
      const product = allProducts.find(p => p.id === cartItem.productId);
      if (!product) return null;
      return { ...product, quantity: cartItem.quantity };
    }).filter((item): item is (Product & { quantity: number }) => item !== null);
  }, [allProducts, items]);

  const subtotal = cartDetails.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.18; // 18% GST
  const shipping = subtotal > 1000 || subtotal === 0 ? 0 : 99;
  const total = subtotal + tax + shipping;

  const handleProceedToCheckout = () => {
    if (!user) {
      setIsAuthDialogOpen(true);
    } else {
      router.push('/checkout');
    }
  };

  if (isProductsLoading) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Updating Prices...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <div className="flex flex-col items-center gap-8 animate-fade-in">
          <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
            <ShoppingBag className="h-12 w-12" />
          </div>
          <div className="space-y-3">
            <h1 className="text-4xl font-headline font-bold">Your cart is empty</h1>
            <p className="text-muted-foreground max-w-sm mx-auto text-lg">
              Looks like you haven't added any premium gadgets or lifestyle gear yet.
            </p>
          </div>
          <Link href="/">
            <Button size="lg" className="rounded-full px-12 h-14 text-lg font-bold">Start Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-headline font-bold mb-12">Shopping Cart</h1>
      
      <div className="grid lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {cartDetails.map((product) => (
            <Card key={product.id} className="overflow-hidden border-none shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col sm:flex-row gap-6">
                <div className="relative h-32 w-32 rounded-xl overflow-hidden border bg-muted flex-shrink-0 mx-auto sm:mx-0">
                  {product.imageUrls?.[0] ? (
                    <Image 
                      src={product.imageUrls[0]} 
                      alt={product.name} 
                      fill 
                      className="object-cover" 
                      sizes="128px"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Package className="h-10 w-10 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <h3 className="font-bold text-xl line-clamp-1">{product.name}</h3>
                      <Badge variant="secondary" className="capitalize px-3">{product.categoryId}</Badge>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-destructive hover:bg-destructive/10 shrink-0"
                      onClick={() => removeItem(product.id)}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="flex items-center border rounded-xl h-11 bg-background overflow-hidden">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-none border-r"
                        onClick={() => updateQuantity(product.id, product.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-12 text-center text-lg font-bold">{product.quantity}</span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-none border-l"
                        onClick={() => updateQuantity(product.id, product.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="font-bold text-2xl text-primary">₹{(product.price * product.quantity).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary */}
        <div className="flex flex-col gap-8">
          <Card className="shadow-2xl border-none bg-card">
            <CardContent className="p-8 flex flex-col gap-6">
              <h2 className="text-2xl font-bold">Order Summary</h2>
              <div className="space-y-4">
                <div className="flex justify-between text-muted-foreground text-lg">
                  <span>Subtotal</span>
                  <span className="font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-muted-foreground text-lg">
                  <span>Tax (18% GST)</span>
                  <span className="font-medium">₹{tax.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-muted-foreground text-lg">
                  <span>Delivery</span>
                  <span className="font-bold text-green-600">
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-2xl font-bold pt-2">
                  <span>Total Amount</span>
                  <span className="text-primary">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <Button 
                onClick={handleProceedToCheckout}
                className="w-full h-16 text-xl font-bold group mt-4 rounded-2xl shadow-lg"
              >
                Proceed to Checkout
                <ArrowRight className="h-6 w-6 ml-2 transition-transform group-hover:translate-x-2" />
              </Button>
            </CardContent>
          </Card>
          
          <div className="bg-primary/5 p-6 rounded-2xl border border-primary/20 flex gap-4 items-start">
            <Package className="h-6 w-6 text-primary shrink-0 mt-1" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              ByteBazaar guarantees authenticity and secure payments. All products are sourced directly from verified vendors.
            </p>
          </div>
        </div>
      </div>

      <AuthPromptDialog 
        open={isAuthDialogOpen} 
        onOpenChange={setIsAuthDialogOpen} 
      />
    </div>
  );
}