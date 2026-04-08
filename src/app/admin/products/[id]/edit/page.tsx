"use client"

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useFirestore, useDoc, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, Save, Upload, Trash2, Eye, Loader2, Package } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { CATEGORIES } from '@/lib/mock-data';
import { toast } from '@/hooks/use-toast';
import type { Product } from '@/lib/types';

export default function EditProductPage() {
  const router = useRouter();
  const { id } = useParams();
  const db = useFirestore();
  const { isAdmin, isSynced } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  const productRef = doc(db, 'products', id as string);
  const { data: product, isLoading: isProductLoading } = useDoc<Product>(productRef);

  useEffect(() => {
    if (product) {
      setImageUrl(product.imageUrls?.[0] || '');
    }
  }, [product]);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!product || !isAdmin) return;

    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    
    const updatedData = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      categoryId: (formData.get('category') as string).toLowerCase(),
      price: Number(formData.get('price')),
      weight: Number(formData.get('weight')),
      weightUnit: formData.get('weightUnit') as string,
      stockQuantity: Number(formData.get('stockQuantity')),
      imageUrls: [imageUrl || 'https://placehold.co/600x600?text=Product+Image'],
      isActive: formData.get('status') === 'active',
      updatedAt: new Date().toISOString()
    };

    updateDocumentNonBlocking(productRef, updatedData);
    
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: "Product Updated",
        description: "The changes have been successfully saved to the database.",
      });
      router.push('/admin/products');
    }, 800);
  };

  if (isProductLoading || !isSynced) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Package className="h-12 w-12 text-muted-foreground/30" />
        <h2 className="text-xl font-bold">Product not found</h2>
        <Link href="/admin/products">
          <Button variant="outline">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/products">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold">Edit Product</h1>
            <p className="text-xs text-muted-foreground font-mono">UUID: {product.id}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/products/${product.id}`} target="_blank">
            <Button variant="outline" size="sm" className="gap-2">
              <Eye className="h-4 w-4" />
              Preview
            </Button>
          </Link>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid md:grid-cols-3 gap-6 pb-12">
        <div className="md:col-span-2 flex flex-col gap-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input name="name" id="name" defaultValue={product.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  name="description"
                  id="description" 
                  defaultValue={product.description}
                  className="min-h-[180px]"
                  required 
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Media & Visuals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="imageUrl">Product Image URL</Label>
                <Input 
                  id="imageUrl" 
                  placeholder="https://example.com/image.jpg" 
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>
              <div className="relative aspect-video rounded-xl overflow-hidden border bg-muted group">
                {imageUrl ? (
                  <Image src={imageUrl} alt="Preview" fill className="object-cover" />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <Upload className="h-8 w-8" />
                    <span className="text-xs">No image provided</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Classification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select name="category" defaultValue={product.categoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat.toLowerCase()}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Listing Status</Label>
                <Select name="status" defaultValue={product.isActive ? "active" : "draft"}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active (Visible)</SelectItem>
                    <SelectItem value="draft">Draft (Hidden)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Pricing & Stock</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price (₹)</Label>
                <Input name="price" id="price" type="number" defaultValue={product.price} required step="0.01" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stockQuantity">Stock Quantity</Label>
                <Input name="stockQuantity" id="stockQuantity" type="number" defaultValue={product.stockQuantity} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight</Label>
                  <Input name="weight" id="weight" type="number" step="0.01" defaultValue={product.weight} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weightUnit">Unit</Label>
                  <Select name="weightUnit" defaultValue={product.weightUnit}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="grams">Grams</SelectItem>
                      <SelectItem value="kg">KG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full h-14 font-bold gap-3 text-lg shadow-lg" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Save className="h-6 w-6" />
            )}
            {isSubmitting ? 'Syncing...' : 'Update Product'}
          </Button>
        </div>
      </form>
    </div>
  );
}
