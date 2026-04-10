
"use client"

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { 
  Bell, 
  Shield, 
  Store, 
  Mail, 
  Smartphone, 
  Globe, 
  Save, 
  User,
  Key
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: "Settings Saved",
        description: "Your configurations have been updated successfully.",
      });
    }, 1000);
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto pb-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your store configurations and administrative preferences.</p>
      </div>

      <div className="grid gap-6">
        {/* Store Profile */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Store className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Store Profile</CardTitle>
            </div>
            <CardDescription>Public information about your storefront.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storeName">Store Name</Label>
                <Input id="storeName" defaultValue="ByteBazaar" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storeEmail">Support Email</Label>
                <Input id="storeEmail" defaultValue="support@bytebazaar.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="storeAddress">Business Address</Label>
              <Input id="storeAddress" defaultValue="123 Tech Avenue, Silicon Valley, CA" />
            </div>
          </CardContent>
        </Card>

        {/* Store Status */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Store Status</CardTitle>
            </div>
            <CardDescription>Control the visibility and operational state of your store.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
              <div className="space-y-0.5">
                <p className="text-sm font-bold">Maintenance Mode</p>
                <p className="text-xs text-muted-foreground">Temporarily disable customer access to the storefront.</p>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
              <div className="space-y-0.5">
                <p className="text-sm font-bold">Registration Open</p>
                <p className="text-xs text-muted-foreground">Allow new customers to create accounts.</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Notifications</CardTitle>
            </div>
            <CardDescription>Manage how you receive updates about orders and system events.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">New Order Email Alerts</span>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Stock Level Push Notifications</span>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Security & Profile */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Account Security</CardTitle>
            </div>
            <CardDescription>Update your personal admin profile and password.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <div className="flex items-center gap-2 p-2 rounded-md border bg-muted/30 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  {user?.name || 'Administrator'}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email Address</Label>
                <div className="flex items-center gap-2 p-2 rounded-md border bg-muted/30 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {user?.email || 'admin@bytebazaar.com'}
                </div>
              </div>
            </div>
            <Button variant="outline" className="w-full gap-2 border-primary/20 hover:bg-primary/5">
              <Key className="h-4 w-4" />
              Change Password
            </Button>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4 mt-4">
          <Button variant="ghost">Discard Changes</Button>
          <Button onClick={handleSave} className="gap-2 px-8 h-12 font-bold shadow-lg" disabled={isSaving}>
            {isSaving ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>
    </div>
  );
}
