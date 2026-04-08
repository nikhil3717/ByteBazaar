
"use client"

import { useState, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  MoreHorizontal, 
  Eye,
  EyeOff,
  Package,
  Loader2
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Product } from '@/lib/types';
import { toast } from '@/hooks/use-toast';

export default function AdminProductsPage() {
  const db = useFirestore();
  const { isAdmin, isSynced, isLoading: isAuthLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  const productsQuery = useMemoFirebase(() => {
    if (!isAdmin || !isSynced) return null;
    return query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  }, [db, isAdmin, isSynced]);

  const { data: products, isLoading: isProductsLoading } = useCollection<Product>(productsQuery);

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    return products.filter(p => 
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.categoryId?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  const toggleStatus = (product: Product) => {
    const productRef = doc(db, 'products', product.id);
    updateDocumentNonBlocking(productRef, { 
      isActive: !product.isActive,
      updatedAt: new Date().toISOString()
    });
    
    toast({
      title: "Status Updated",
      description: `${product.name} is now ${!product.isActive ? 'Active' : 'Inactive'}.`,
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      const productRef = doc(db, 'products', id);
      deleteDocumentNonBlocking(productRef);
      toast({
        title: "Product Deleted",
        description: "The product has been removed from the catalog.",
      });
    }
  };

  const isLoading = isAuthLoading || isProductsLoading || !isSynced;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or category..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Link href="/admin/products/new">
          <Button className="gap-2 w-full sm:w-auto font-bold">
            <Plus className="h-4 w-4" />
            Add New Product
          </Button>
        </Link>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-24 text-center">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground font-medium">Syncing product catalog...</p>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground/50">
              <Package className="h-8 w-8" />
            </div>
            <p className="text-muted-foreground font-medium">No products found.</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[80px]">Image</TableHead>
                <TableHead>Product Details</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell>
                    <div className="relative h-12 w-12 rounded-lg overflow-hidden border bg-muted">
                      {product.imageUrls?.[0] && product.imageUrls[0].trim() !== "" ? (
                        <Image 
                          src={product.imageUrls[0]} 
                          alt="" 
                          fill 
                          className="object-cover" 
                          sizes="48px"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <Package className="h-4 w-4 text-muted-foreground/50" />
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{product.name}</span>
                      <span className="text-[10px] text-muted-foreground font-mono uppercase">
                        {product.weight} {product.weightUnit}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">{product.categoryId}</Badge>
                  </TableCell>
                  <TableCell className="font-bold text-primary">₹{product.price?.toLocaleString('en-IN')}</TableCell>
                  <TableCell>
                    <span className={`text-sm font-medium ${product.stockQuantity < 10 ? 'text-destructive font-bold' : 'text-muted-foreground'}`}>
                      {product.stockQuantity || 0} units
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.isActive ? 'default' : 'secondary'} className="gap-1.5 h-6">
                      <div className={`h-1.5 w-1.5 rounded-full ${product.isActive ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground'}`} />
                      {product.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/products/${product.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" /> Edit Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleStatus(product)}>
                          {product.isActive ? (
                            <><EyeOff className="mr-2 h-4 w-4" /> Mark Inactive</>
                          ) : (
                            <><Eye className="mr-2 h-4 w-4" /> Mark Active</>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-destructive focus:bg-destructive/10"
                          onClick={() => handleDelete(product.id, product.name)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete Product
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
