"use client"

import { useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore'; // ✅ orderBy hataya
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, UserRound, Mail, Calendar, Filter, MoreHorizontal } from 'lucide-react';
import { format } from 'date-fns';
import type { User } from '@/lib/types';

// ✅ Safe date parser for Firestore Timestamp or string
const parseDate = (date: any): Date => {
  if (!date) return new Date(0);
  if (typeof date.toDate === 'function') return date.toDate();
  return new Date(date);
};

export default function AdminCustomersPage() {
  const db = useFirestore();
  const { isAdmin, isLoading: isAuthLoading, isSynced } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  // ✅ Removed orderBy — no composite index needed
  const customersQuery = useMemoFirebase(() => {
    if (isAuthLoading || !isAdmin || !isSynced) return null;
    return query(
      collection(db, 'users'), 
      where('role', '==', 'customer')
    );
  }, [db, isAdmin, isAuthLoading, isSynced]);

  const { data: rawCustomers, isLoading: isCustomersLoading } = useCollection<User>(customersQuery);

  // ✅ Client-side sort + search filter
  const filteredCustomers = useMemo(() => {
    if (!rawCustomers) return [];
    const sorted = rawCustomers.slice().sort((a, b) => 
      parseDate(b.createdAt).getTime() - parseDate(a.createdAt).getTime()
    );
    if (!searchTerm) return sorted;
    return sorted.filter(customer => 
      customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [rawCustomers, searchTerm]);

  const isLoading = isAuthLoading || isCustomersLoading || !isSynced;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Customer Management</h1>
        <p className="text-muted-foreground">View and manage your registered customer base.</p>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative flex-1 w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search customers by name or email..." 
                className="pl-9 h-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="h-4 w-4" />
                Filter
              </Button>
              <Badge variant="secondary" className="h-9 px-4 flex items-center">
                Total: {rawCustomers?.length || 0}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-24 text-center">
              <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-muted-foreground font-medium">Loading customer directory...</p>
              </div>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="py-24 text-center flex flex-col items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground/50">
                <UserRound className="h-8 w-8" />
              </div>
              <p className="text-muted-foreground font-medium">No customers found.</p>
            </div>
          ) : (
            <div className="rounded-xl border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-bold">Customer</TableHead>
                    <TableHead className="font-bold">Contact Info</TableHead>
                    <TableHead className="font-bold">Member Since</TableHead>
                    <TableHead className="font-bold">Status</TableHead>
                    <TableHead className="text-right font-bold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer) => (
                    <TableRow key={customer.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border">
                            <AvatarFallback className="bg-primary/10 text-primary font-bold">
                              {customer.name?.charAt(0).toUpperCase() || '?'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm">{customer.name}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              ID: {customer.id?.slice(-8).toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-xs">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            {customer.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-xs">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {/* ✅ Fixed Firestore Timestamp parsing */}
                          {customer.createdAt 
                            ? format(parseDate(customer.createdAt), 'MMM dd, yyyy') 
                            : 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-bold">
                          Active
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}