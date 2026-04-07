
'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { UserPlus, LogIn, ShoppingBag } from "lucide-react";

interface AuthPromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthPromptDialog({ open, onOpenChange }: AuthPromptDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex flex-col items-center gap-4 text-center">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-2xl font-bold">Join ByteBazaar</DialogTitle>
            <DialogDescription className="text-balance">
              Create an account to track your orders, receive exclusive offers, and enjoy a seamless checkout experience.
            </DialogDescription>
          </div>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="bg-muted/50 p-4 rounded-lg border border-border text-sm flex flex-col gap-2">
            <p className="font-semibold text-foreground flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Faster checkout next time
            </p>
            <p className="font-semibold text-foreground flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Detailed order history
            </p>
            <p className="font-semibold text-foreground flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Member-only early access
            </p>
          </div>
        </div>
        <DialogFooter className="flex flex-col sm:flex-row gap-3">
          <Link href="/login" className="flex-1">
            <Button variant="outline" className="w-full gap-2 h-11">
              <LogIn className="h-4 w-4" />
              Login
            </Button>
          </Link>
          <Link href="/register" className="flex-1">
            <Button className="w-full gap-2 h-11">
              <UserPlus className="h-4 w-4" />
              Sign Up
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
