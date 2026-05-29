'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, FileText, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-br from-[#1a73e8]/10 to-[#1558b0]/5 blur-3xl" />
      </div>
      <div className="mx-auto max-w-7xl px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="mb-6 inline-flex items-center rounded-full border border-border bg-muted/50 px-4 py-1.5 text-sm text-muted-foreground">
            Built for modern schools
          </span>
          <h1 className="mx-auto max-w-4xl text-5xl font-bold tracking-tight md:text-7xl">
            <span className="gradient-text">Daily Reports</span>
            <br />
            & Schedule Management
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Streamline teaching reports, automate schedules, and give administrators complete visibility —
            all in one premium platform.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="gap-2">
                Start Free Trial <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline">
                See Features
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mx-auto mt-20 grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-3"
        >
          {[
            { icon: Calendar, label: 'Smart Schedules', desc: 'CSV upload & auto-generate' },
            { icon: FileText, label: 'Period Reports', desc: 'Submit per class period' },
            { icon: Users, label: 'Team Management', desc: 'Teachers, classes & analytics' },
          ].map((item, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md">
              <item.icon className="mb-3 h-8 w-8 text-primary" />
              <h3 className="font-semibold">{item.label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
