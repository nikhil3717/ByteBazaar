
"use client"

import React, { useState } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Heart, Share2, Shield, Truck, RotateCcw, Minus, Plus, Loader2, Package } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { AuthPromptDialog } from '@/components/auth/AuthPromptDialog';
import type { Product } from '@/lib/types';

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const db = useFirestore();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);

  const productRef = useMemoFirebase(() => doc(db, 'products', id as string), [db, id]);
  const { data: product, isLoading } = useDoc<Product>(productRef);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground font-medium">Fetching details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center flex flex-col items-center gap-6">
        <Package className="h-16 w-16 text-muted-foreground/30" />
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Product not found</h1>
          <p className="text-muted-foreground">The item you are looking for might have been removed or renamed.</p>
        </div>
        <Button onClick={() => router.push('/')} variant="outline">Back to Store</Button>
      </div>
    );
  }

  const handleQuantity = (val: number) => {
    const next = quantity + val;
    if (next >= 1 && next <= product.stockQuantity) {
      setQuantity(next);
    }
  };

  const handleAddToCart = () => {
    addItem(product.id, quantity);
    toast({
      title: "Added to cart",
      description: `${quantity}x ${product.name} added to your cart.`,
    });
  };

  const handleBuyNow = () => {
    if (!user) {
      setIsAuthDialogOpen(true);
      return;
    }
    addItem(product.id, quantity);
    router.push('/checkout');
  };

  const mainImage = product.imageUrls?.[0] || 'https://placehold.co/600x600?text=No+Image';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-2 gap-12">
        {/* Gallery */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-card border shadow-sm">
            <Image
              src={product.imageUrls?.[activeImage] || mainImage}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {product.imageUrls?.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImage(idx)}
                className={`relative w-24 h-24 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${
                  activeImage === idx ? 'border-primary ring-2 ring-primary/20' : 'border-transparent'
                }`}
              >
                <Image src={img} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Badge className="w-fit capitalize">{product.categoryId}</Badge>
            <h1 className="text-4xl font-headline font-bold leading-tight">{product.name}</h1>
            <div className="flex items-center gap-4 mt-2">
              <span className="text-3xl font-bold text-primary">₹{product.price.toLocaleString('en-IN')}</span>
              <span className="text-muted-foreground text-sm">
                ({product.weight} {product.weightUnit})
              </span>
            </div>
          </div>

          <p className="text-lg text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Stock Status:</span>
              {product.stockQuantity > 0 ? (
                <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                  <div className="h-2 w-2 rounded-full bg-green-600 animate-pulse" />
                  {product.stockQuantity < 10 ? `Only ${product.stockQuantity} left!` : 'In Stock'}
                </span>
              ) : (
                <span className="text-sm text-destructive font-medium">Out of Stock</span>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-lg h-12 bg-card">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleQuantity(-1)}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleQuantity(1)}
                  disabled={quantity >= product.stockQuantity}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-1 gap-2">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-12 w-12 border-muted-foreground/20"
                >
                  <Heart className="h-5 w-5" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-12 w-12 border-muted-foreground/20"
                >
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                className="flex-1 h-14 text-lg font-bold gap-2" 
                size="lg"
                onClick={handleAddToCart}
                disabled={product.stockQuantity <= 0}
              >
                <ShoppingCart className="h-5 w-5" />
                Add to Cart
              </Button>
              <Button 
                variant="secondary" 
                className="flex-1 h-14 text-lg font-bold bg-accent text-white hover:bg-accent/90" 
                size="lg"
                onClick={handleBuyNow}
                disabled={product.stockQuantity <= 0}
              >
                Buy Now
              </Button>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center text-center gap-2">
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <Truck className="h-5 w-5 text-primary" />
              </div>
              <span className="text-xs font-bold uppercase">Fast Delivery</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <RotateCcw className="h-5 w-5 text-primary" />
              </div>
              <span className="text-xs font-bold uppercase">7 Days Returns</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <span className="text-xs font-bold uppercase">Genuine Brand</span>
            </div>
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
