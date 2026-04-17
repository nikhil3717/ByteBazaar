
"use client"

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Truck, ShieldCheck, Zap, Loader2, Package, Search } from 'lucide-react';
import { CATEGORIES } from '@/lib/mock-data';
import { Input } from '@/components/ui/input';
import type { Product } from '@/lib/types';

export default function Home() {
  const db = useFirestore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch all products from Firestore - Rules now explicitly allow public list access
  const productsQuery = useMemoFirebase(() => {
    return query(collection(db, 'products'));
  }, [db]);

  const { data: allProducts, isLoading, error } = useCollection<Product>(productsQuery);

  const filteredProducts = useMemo(() => {
    if (!allProducts) return [];
    
    return allProducts.filter(product => {
      // 1. Show only active products to customers
      if (!product.isActive) return false;
      
      // 2. Filter by category
      if (selectedCategory && product.categoryId?.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      
      // 3. Search term filter
      if (searchTerm && !product.name?.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }
      
      return true;
    });
  }, [allProducts, selectedCategory, searchTerm]);

  return (
    <div className="flex flex-col gap-12 pb-24">
      {/* Hero Section */}
      <section className="relative min-h-[450px] flex items-center bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute top-0 -left-1/4 w-1/2 h-full bg-accent/40 blur-[100px] rounded-full" />
          <div className="absolute bottom-0 -right-1/4 w-1/2 h-full bg-blue-400/30 blur-[100px] rounded-full" />
        </div>
        <div className="container mx-auto px-4 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6 animate-slide-up">
            <Badge className="w-fit bg-accent text-white px-3 py-1 font-bold border-none">
              Featured Collection
            </Badge>
            <h1 className="text-5xl md:text-7xl font-headline font-black text-white leading-tight">
              Next-Gen <br />
              <span className="text-accent">Experience.</span>
            </h1>
            <p className="text-lg text-white/80 max-w-lg">
              Curated selection of high-performance tech and lifestyle products for the digital native.
            </p>
            <div className="flex gap-4 pt-4">
              <Button size="lg" className="h-12 px-8 rounded-full bg-white text-primary hover:bg-white/90 font-bold shadow-lg">
                Shop Now
              </Button>
            </div>
          </div>
          <div className="hidden lg:flex justify-center relative">
            <div className="h-64 w-64 bg-white/10 backdrop-blur-2xl rounded-full border border-white/20 flex items-center justify-center animate-pulse">
              <Package className="h-24 w-24 text-white/50" />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <div className="container mx-auto px-4 -mt-12 relative z-20">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: Truck, title: "Express Shipping", desc: "48-hour delivery nationwide" },
            { icon: ShieldCheck, title: "Genuine Quality", desc: "Sourced from official brands" },
            { icon: Zap, title: "Easy Returns", desc: "7-day no questions asked" }
          ].map((f, i) => (
            <div key={i} className="bg-card p-6 rounded-xl shadow-lg border-l-4 border-primary flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <f.icon className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm">{f.title}</h4>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Catalog Search & Filter */}
      <section className="container mx-auto px-4 flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search catalog..." 
              className="pl-12 h-12 rounded-full border-none bg-card shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 w-full lg:w-auto scrollbar-hide">
            <Button 
              variant={selectedCategory === null ? "default" : "outline"} 
              className="rounded-full px-5 h-10 font-semibold"
              onClick={() => setSelectedCategory(null)}
            >
              All Products
            </Button>
            {CATEGORIES.map(cat => (
              <Button 
                key={cat} 
                variant={selectedCategory === cat.toLowerCase() ? "default" : "outline"} 
                className="rounded-full px-5 h-10 font-semibold whitespace-nowrap"
                onClick={() => setSelectedCategory(cat.toLowerCase())}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="py-24 text-center flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="font-bold text-muted-foreground">Loading ByteBazaar Catalog...</p>
          </div>
        ) : error ? (
          <div className="py-24 text-center bg-destructive/5 rounded-2xl border border-destructive/20 p-8">
            <p className="text-destructive font-bold">Failed to load catalog.</p>
            <p className="text-sm text-muted-foreground mt-2">Please check your internet connection or try again later.</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center bg-card/50 rounded-2xl border-2 border-dashed flex flex-col items-center gap-4">
            <Package className="h-16 w-16 text-muted-foreground/20" />
            <div>
              <h3 className="text-xl font-bold">No items found</h3>
              <p className="text-muted-foreground text-sm">We couldn't find any products matching your criteria.</p>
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
    </div>
  );
}
