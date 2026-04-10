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
import { AuthPromptDialog } from '@/components/auth/AuthPromptDialog';
import type { Product } from '@/lib/types';

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, removeItem, updateQuantity } = useCart();
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const db = useFirestore();

  // Fetch real products to resolve cart details from live data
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
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Syncing your cart with ByteBazaar catalog...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <div className="flex flex-col items-center gap-6 animate-fade-in">
          <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
            <ShoppingBag className="h-12 w-12" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-headline font-bold">Your cart is empty</h1>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Looks like you haven't added anything to your cart yet. Explore our latest drops.
            </p>
          </div>
          <Link href="/">
            <Button size="lg" className="rounded-full px-8">Start Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-headline font-bold mb-8">Shopping Cart</h1>
      
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {cartDetails.map((product) => (
            <Card key={product.id} className="overflow-hidden border-none shadow-sm bg-card/50">
              <CardContent className="p-4 flex gap-4">
                <div className="relative h-24 w-24 rounded-lg overflow-hidden border bg-muted flex-shrink-0">
                  {product.imageUrls?.[0] ? (
                    <Image src={product.imageUrls[0]} alt={product.name} fill className="object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Package className="h-8 w-8 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-lg line-clamp-1">{product.name}</h3>
                      <p className="text-sm text-muted-foreground capitalize">{product.categoryId}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => removeItem(product.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="flex items-center border rounded-md h-9 bg-background">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => updateQuantity(product.id, product.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm font-bold">{product.quantity}</span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => updateQuantity(product.id, product.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="font-bold text-lg">₹{(product.price * product.quantity).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary */}
        <div className="flex flex-col gap-6">
          <Card className="shadow-lg border-none">
            <CardContent className="p-6 flex flex-col gap-4">
              <h2 className="text-xl font-bold">Order Summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>GST (18%)</span>
                  <span>₹{tax.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-primary">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <Button 
                onClick={handleProceedToCheckout}
                className="w-full h-12 text-lg font-bold group mt-4"
              >
                Proceed to Checkout
                <ArrowRight className="h-5 w-5 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
            </CardContent>
          </Card>
          
          <div className="bg-primary/5 p-4 rounded-lg border border-primary/20 flex gap-3">
            <Package className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              By proceeding, you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Refund Policy</span>.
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