"use client"

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Truck, ShieldCheck, Zap, Loader2, Package, Search, Filter } from 'lucide-react';
import { CATEGORIES } from '@/lib/mock-data';
import { Input } from '@/components/ui/input';
import type { Product } from '@/lib/types';

export default function Home() {
  const db = useFirestore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch all products from live Firestore - No filters in query to allow client-side search/category filter easily
  const productsQuery = useMemoFirebase(() => {
    return query(collection(db, 'products'));
  }, [db]);

  const { data: allProducts, isLoading } = useCollection<Product>(productsQuery);

  const filteredProducts = useMemo(() => {
    if (!allProducts) return [];
    
    return allProducts.filter(product => {
      // 1. Show only active products
      if (!product.isActive) return false;
      
      // 2. Filter by category
      if (selectedCategory && product.categoryId.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      
      // 3. Search term filter
      if (searchTerm && !product.name.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }
      
      return true;
    });
  }, [allProducts, selectedCategory, searchTerm]);

  return (
    <div className="flex flex-col gap-12 pb-24">
      {/* Dynamic Hero Section */}
      <section className="relative min-h-[600px] flex items-center bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 -left-1/4 w-1/2 h-full bg-accent/30 blur-[120px] rounded-full" />
          <div className="absolute bottom-0 -right-1/4 w-1/2 h-full bg-blue-400/20 blur-[120px] rounded-full" />
        </div>
        <div className="container mx-auto px-4 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-8 animate-slide-up">
            <Badge className="w-fit bg-accent text-white px-4 py-1.5 text-sm font-bold border-none shadow-lg">
              New Season Arrival
            </Badge>
            <h1 className="text-5xl md:text-7xl font-headline font-black text-white leading-[1.1]">
              Elevate Your <br />
              <span className="text-accent underline decoration-4 underline-offset-8">Lifestyle.</span>
            </h1>
            <p className="text-xl text-white/80 max-w-lg leading-relaxed">
              Discover the latest in premium gadgets, fashion, and home decor. Curated for those who refuse to settle.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Button size="lg" className="h-14 px-10 rounded-full bg-white text-primary hover:bg-white/90 text-lg font-bold shadow-xl">
                Shop the Catalog
              </Button>
            </div>
          </div>
          <div className="hidden lg:block relative h-[500px] animate-fade-in delay-200">
             <div className="absolute inset-0 bg-white/10 backdrop-blur-3xl rounded-[40px] border border-white/20 transform rotate-3" />
             <div className="absolute inset-4 bg-white/20 backdrop-blur-2xl rounded-[30px] border border-white/30 transform -rotate-2 flex items-center justify-center">
                <Package className="h-32 w-32 text-white/40" />
             </div>
          </div>
        </div>
      </section>

      {/* Trust Features */}
      <div className="container mx-auto px-4 -mt-16 relative z-20">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Truck, title: "Fast Shipping", desc: "Across all major cities", border: "border-primary" },
            { icon: ShieldCheck, title: "Verified Brands", desc: "100% Genuine products", border: "border-accent" },
            { icon: Zap, title: "Easy Returns", desc: "7-Day hassle-free returns", border: "border-primary" }
          ].map((feature, i) => (
            <div key={i} className={`bg-card p-8 rounded-2xl shadow-xl border-b-4 ${feature.border} flex items-center gap-5 transition-transform hover:-translate-y-1`}>
              <div className="h-14 w-14 rounded-full bg-primary/5 flex items-center justify-center text-primary shrink-0">
                <feature.icon className="h-7 w-7" />
              </div>
              <div>
                <h4 className="font-bold text-lg">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Categories */}
      <section className="container mx-auto px-4 flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search by product name..." 
              className="pl-12 h-14 rounded-full border-none bg-card shadow-sm text-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-4 w-full lg:w-auto scrollbar-hide">
            <Button 
              variant={selectedCategory === null ? "default" : "outline"} 
              className="rounded-full px-6 h-12 font-bold whitespace-nowrap"
              onClick={() => setSelectedCategory(null)}
            >
              All Items
            </Button>
            {CATEGORIES.map(cat => (
              <Button 
                key={cat} 
                variant={selectedCategory === cat.toLowerCase() ? "default" : "outline"} 
                className="rounded-full px-6 h-12 font-bold whitespace-nowrap"
                onClick={() => setSelectedCategory(cat.toLowerCase())}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {/* Live Product Grid */}
        {isLoading ? (
          <div className="py-32 text-center flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="font-bold text-lg text-muted-foreground">Refreshing Catalog...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-32 text-center flex flex-col items-center gap-6 bg-card/30 rounded-3xl border-2 border-dashed">
            <Package className="h-20 w-20 text-muted-foreground/20" />
            <div className="space-y-2">
              <h3 className="text-2xl font-bold">No items found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {searchTerm ? `We couldn't find anything matching "${searchTerm}"` : "Our shelves are currently being updated. Please check back shortly!"}
              </p>
            </div>
            {searchTerm && <Button onClick={() => setSearchTerm('')} variant="link">Clear Search</Button>}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}