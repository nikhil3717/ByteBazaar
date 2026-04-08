
"use client"

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const outOfStock = product.stockQuantity <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product.id, 1);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const mainImage = product.imageUrls?.[0] && product.imageUrls[0].trim() !== "" 
    ? product.imageUrls[0] 
    : 'https://placehold.co/600x600?text=No+Image';

  return (
    <Link href={`/products/${product.id}`} className="group h-full">
      <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg border-none bg-card/50 backdrop-blur">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <Image
            src={mainImage}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          />
          {outOfStock && (
            <div className="absolute inset-0 bg-background/60 flex items-center justify-center backdrop-blur-[2px]">
              <Badge variant="destructive" className="text-sm font-semibold px-3 py-1">Out of Stock</Badge>
            </div>
          )}
          <Badge className="absolute top-2 right-2 bg-background/80 text-foreground backdrop-blur-md border-none font-medium">
            {product.categoryId}
          </Badge>
        </div>
        <CardContent className="p-4 flex-1">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              {product.weight} {product.weightUnit}
            </span>
            <h3 className="font-headline font-semibold text-base line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-lg font-bold text-primary mt-1">
              ₹{product.price?.toLocaleString('en-IN')}
            </p>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <Button 
            className="w-full gap-2 font-semibold" 
            disabled={outOfStock}
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
