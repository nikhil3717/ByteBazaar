
"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import { Package, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { user, login, isLoading } = useAuth();
  const router = useRouter();

  // Redirect user once they are authenticated
  useEffect(() => {
    if (user && !isLoading) {
      router.push(user.role === 'admin' ? '/admin' : '/');
    }
  }, [user, isLoading, router]);

  const handleLogin = (role: 'customer' | 'admin') => {
    if (!email || !password) {
      toast({
        title: "Validation Error",
        description: "Please enter both email and password.",
        variant: "destructive"
      });
      return;
    }
    
    login(email, password);
    toast({
      title: "Logging in...",
      description: `Attempting to sign in to your ${role === 'admin' ? 'Admin' : 'Customer'} account.`,
    });
  };

  return (
    <div className="container mx-auto px-4 min-h-[calc(100vh-140px)] flex items-center justify-center py-12">
      <Card className="w-full max-w-md border-none shadow-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 bg-primary rounded-xl flex items-center justify-center">
              <Package className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold">Welcome Back</CardTitle>
          <CardDescription>Login to your account to continue shopping</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="customer" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="customer">Customer</TabsTrigger>
              <TabsTrigger value="admin">Administrator</TabsTrigger>
            </TabsList>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  placeholder="name@example.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <TabsContent value="customer" className="mt-6">
              <Button className="w-full font-bold" onClick={() => handleLogin('customer')}>
                Login as Customer
              </Button>
            </TabsContent>
            <TabsContent value="admin" className="mt-6">
              <Button variant="secondary" className="w-full font-bold bg-accent text-white hover:bg-accent/90" onClick={() => handleLogin('admin')}>
                <ShieldCheck className="mr-2 h-4 w-4" />
                Login as Admin
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <div className="text-sm text-center text-muted-foreground">
            Don't have an account? <Link href="/register" className="text-primary font-bold hover:underline">Sign up</Link>
          </div>
          <Separator />
          <div className="bg-muted/50 p-4 rounded-lg text-xs text-muted-foreground">
            <p className="font-bold mb-1">Demo Account Instructions:</p>
            <p>If you don't have an account, please use the "Sign up" link above. Firebase requires valid email formats and passwords of at least 6 characters.</p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
