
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

  // Use live products from Firestore
  const productsQuery = useMemoFirebase(() => {
    if (!db) return null;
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
      <section className="relative h-[500px] w-full bg-primary flex items-center overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
        <div className="container mx-auto px-4 relative z-10 grid md:grid-cols-2 items-center gap-8">
          <div className="flex flex-col gap-6 animate-slide-up">
            <Badge className="w-fit bg-accent text-accent-foreground font-bold px-4 py-1 border-none">ByteBazaar Exclusive</Badge>
            <h1 className="text-5xl md:text-7xl font-headline font-extrabold text-white leading-tight">
              Elevate Your <br/><span className="text-accent">Digital Life.</span>
            </h1>
            <p className="text-xl text-white/80 max-w-lg">
              Discover ByteBazaar's curated collection of premium gadgets, high-end fashion, and essential electronics. 
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-bold px-8">
                Shop Now
              </Button>
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10 px-8">
                Learn More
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
              <h4 className="font-bold text-lg">Fast Shipping</h4>
              <p className="text-sm text-muted-foreground">Free on orders above ₹1,000</p>
            </div>
          </div>
          <div className="bg-card p-6 rounded-xl shadow-lg border-b-4 border-accent flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center text-accent">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-lg">Secure Payments</h4>
              <p className="text-sm text-muted-foreground">100% encrypted checkout</p>
            </div>
          </div>
          <div className="bg-card p-6 rounded-xl shadow-lg border-b-4 border-primary flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-lg">24/7 Support</h4>
              <p className="text-sm text-muted-foreground">Dedicated customer care team</p>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <section className="container mx-auto px-4 mt-8">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
          <h2 className="text-3xl font-headline font-bold">Featured Catalog</h2>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide w-full sm:w-auto">
            <Button 
              variant={selectedCategory === null ? "default" : "ghost"} 
              size="sm" 
              className="rounded-full"
              onClick={() => setSelectedCategory(null)}
            >
              All Items
            </Button>
            {CATEGORIES.map(cat => (
              <Button 
                key={cat} 
                variant={selectedCategory === cat.toLowerCase() ? "default" : "ghost"} 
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
              <p className="font-medium text-muted-foreground">Connecting to ByteBazaar...</p>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center gap-4 border-2 border-dashed rounded-2xl bg-card/30">
            <Package className="h-12 w-12 text-muted-foreground/30" />
            <div className="space-y-1">
              <p className="text-lg font-bold">No Products Available</p>
              <p className="text-sm text-muted-foreground">
                {selectedCategory 
                  ? `No products found in the "${selectedCategory}" category.` 
                  : "We are restocking our latest collection. Check back soon!"}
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

        <div className="mt-12 flex justify-center">
          <Button variant="outline" size="lg" className="group gap-2 rounded-full px-8">
            Explore Full Collection
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-card py-16 mt-16 border-y">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-4xl font-headline font-bold mb-4">Join the ByteBazaar Community</h2>
          <p className="text-lg text-muted-foreground mb-8">Subscribe to get exclusive offers, early access to new drops, and professional tech reviews.</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input 
              type="email" 
              placeholder="Enter your email address" 
              className="flex-1 px-6 py-3 rounded-full bg-muted border-none focus:ring-2 focus:ring-primary outline-none text-sm"
            />
            <Button size="lg" className="rounded-full px-8 py-6 font-bold">Subscribe Now</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
