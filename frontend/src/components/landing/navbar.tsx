'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Sun } from 'lucide-react';

export function Navbar() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 z-50 w-full border-b border-gray-200 bg-white/90 backdrop-blur-xl shadow-sm"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight text-gray-900">
          TeacherReport
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
            Features
          </a>
          <a href="#pricing" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
            Pricing
          </a>
          <a href="#faq" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
            FAQ
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="bg-gray-100 border border-gray-200 text-gray-500 hover:text-gray-900">
            <Sun className="h-4 w-4" />
          </Button>
          <Link href="/login">
            <Button variant="ghost">Login</Button>
          </Link>
          <Link href="/signup">
            <Button>Get Started</Button>
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
