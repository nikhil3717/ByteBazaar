"use client"

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Zap, ShieldCheck, Truck, Loader2, Package } from 'lucide-react';
import { CATEGORIES } from '@/lib/mock-data';
import type { Product } from '@/lib/types';

export default function Home() {
  const db = useFirestore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Fetch all products from the live products collection
  const productsQuery = useMemoFirebase(() => {
    return query(
      collection(db, 'products'),
      orderBy('createdAt', 'desc')
    );
  }, [db]);

  const { data: allProducts, isLoading } = useCollection<Product>(productsQuery);

  const filteredProducts = useMemo(() => {
    if (!allProducts) return [];
    // Show only active products
    const activeProducts = allProducts.filter(p => p.isActive === true);
    if (!selectedCategory) return activeProducts;
    return activeProducts.filter(
      p => p.categoryId.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [allProducts, selectedCategory]);

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Hero Section */}
      <section className="relative h-[400px] md:h-[500px] w-full bg-primary flex items-center overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
        <div className="container mx-auto px-4 relative z-10 grid md:grid-cols-2 items-center gap-8">
          <div className="flex flex-col gap-6 animate-slide-up">
            <Badge className="w-fit bg-accent text-accent-foreground font-bold px-4 py-1 border-none">New Arrivals</Badge>
            <h1 className="text-4xl md:text-6xl font-headline font-extrabold text-white leading-tight">
              Upgrade Your <br/><span className="text-accent">Experience.</span>
            </h1>
            <p className="text-lg text-white/80 max-w-lg">
              Explore our handpicked selection of premium electronics, gadgets, and lifestyle essentials.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-bold px-8 rounded-full">
                Shop Now
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <div className="container mx-auto px-4 -mt-12 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card p-6 rounded-xl shadow-lg border-b-4 border-primary flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-lg">Free Shipping</h4>
              <p className="text-sm text-muted-foreground">On all orders over ₹1,000</p>
            </div>
          </div>
          <div className="bg-card p-6 rounded-xl shadow-lg border-b-4 border-accent flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center text-accent">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-lg">Secure Payments</h4>
              <p className="text-sm text-muted-foreground">Certified encrypted checkout</p>
            </div>
          </div>
          <div className="bg-card p-6 rounded-xl shadow-lg border-b-4 border-primary flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-lg">Fast Support</h4>
              <p className="text-sm text-muted-foreground">Dedicated response team</p>
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Section */}
      <section className="container mx-auto px-4 mt-8">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
          <h2 className="text-3xl font-headline font-bold">ByteBazaar Collection</h2>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide w-full sm:w-auto">
            <Button 
              variant={selectedCategory === null ? "default" : "outline"} 
              size="sm" 
              className="rounded-full"
              onClick={() => setSelectedCategory(null)}
            >
              All Items
            </Button>
            {CATEGORIES.map(cat => (
              <Button 
                key={cat} 
                variant={selectedCategory === cat.toLowerCase() ? "default" : "outline"} 
                size="sm" 
                className="rounded-full whitespace-nowrap"
                onClick={() => setSelectedCategory(cat.toLowerCase())}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="py-24 text-center">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="font-medium text-muted-foreground">Syncing catalog...</p>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center gap-4 border-2 border-dashed rounded-2xl bg-card/30">
            <Package className="h-12 w-12 text-muted-foreground/30" />
            <div className="space-y-1">
              <p className="text-lg font-bold">No Products Found</p>
              <p className="text-sm text-muted-foreground">
                {selectedCategory 
                  ? `There are no products available in "${selectedCategory}" yet.` 
                  : "We're currently restocking our shelves. Check back soon!"}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Newsletter */}
      <section className="bg-card py-16 mt-8 border-y">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-3xl font-headline font-bold mb-4">Stay in the Loop</h2>
          <p className="text-lg text-muted-foreground mb-8">Get notified about flash sales, new arrivals, and exclusive member discounts.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input 
              type="email" 
              placeholder="Your email address" 
              className="flex-1 px-6 py-3 rounded-full bg-muted border border-transparent focus:border-primary outline-none text-sm transition-all"
            />
            <Button size="lg" className="rounded-full px-8 py-6 font-bold">Subscribe</Button>
          </div>
        </div>
      </section>
    </div>
  );
}