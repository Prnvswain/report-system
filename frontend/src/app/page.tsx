'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Navbar } from '@/components/landing/navbar';
import { Footer } from '@/components/landing/footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';

const reveal = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-100px' as const },
  transition: { duration: 0.55, ease: 'easeOut' as const },
};

const hierarchyTabs = [
  { id: 'class', label: 'Class 10', progress: 35 },
  { id: 'subject', label: 'Mathematics', progress: 55 },
  { id: 'chapter', label: 'Chapter 1', progress: 75 },
];

export default function HomePage() {
  const [activeHierarchy, setActiveHierarchy] = useState(hierarchyTabs[2].id);
  const [glow, setGlow] = useState<Record<string, { x: number; y: number }>>({});

  const activeNode = useMemo(
    () => hierarchyTabs.find((item) => item.id === activeHierarchy) ?? hierarchyTabs[0],
    [activeHierarchy]
  );

  const featureCards = [
    {
      id: 'super-admin',
      title: 'Super Admin Command Center',
      description: 'Manage schools, subscriptions, and platform-wide compliance from one secure cockpit.',
      icon: ShieldCheck,
      span: 'md:col-span-2',
    },
    {
      id: 'school-admin',
      title: 'School Admin Control',
      description: 'Create teachers, monitor submissions, and optimize operations with zero friction.',
      icon: Building2,
      span: 'md:col-span-1',
    },
    {
      id: 'teacher',
      title: 'Teacher Daily Workflow',
      description: 'Submit period-wise reports in seconds with smart progress tracking and class insights.',
      icon: GraduationCap,
      span: 'md:col-span-1',
    },
    {
      id: 'collaboration',
      title: 'Cross-Role Collaboration',
      description: 'Role-based visibility keeps leadership, admins, and teachers perfectly aligned.',
      icon: Users,
      span: 'md:col-span-2',
    },
  ];

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(79,70,229,0.18),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(139,92,246,0.16),transparent_35%),radial-gradient(circle_at_50%_70%,rgba(16,185,129,0.12),transparent_40%)]" />
      <Navbar />

      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-20 md:pt-28">
        <motion.div {...reveal} className="text-center">
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <Badge className="border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-md">
              <Sparkles className="mr-2 h-3.5 w-3.5 text-violet-300" />
              Now live: Version 2.0
            </Badge>
          </motion.div>
          <h1 className="mt-6 text-balance text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
            The Modern Operating System for
            <span className="block bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
              School Reporting Excellence
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-pretty text-sm text-slate-300 sm:text-base md:text-lg">
            Enterprise-grade visibility for super admins, school admins, and teachers. Track execution,
            progress, and reporting quality from a single intelligent platform.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup">
              <Button size="lg" className="min-w-44 bg-indigo-600 text-white hover:bg-indigo-500">
                Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="min-w-44 border-white/20 bg-white/5 hover:bg-white/10">
                View Live Demo
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          {...reveal}
          transition={{ ...reveal.transition, delay: 0.1 }}
          className="relative mx-auto mt-14 max-w-5xl"
        >
          <div className="rounded-2xl border border-white/10 bg-white/5 p-2 backdrop-blur-md">
            <div className="rounded-xl border border-white/10 bg-slate-900/90 p-5 shadow-2xl">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                <p className="ml-2 text-xs text-slate-400">Product Dashboard Preview</p>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {['Active Teachers', 'Classes', 'Reports'].map((label, idx) => (
                  <div key={label} className="rounded-lg border border-white/10 bg-slate-800/70 p-4">
                    <p className="text-xs text-slate-400">{label}</p>
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.12 }}
                      className="mt-2 text-2xl font-semibold"
                    >
                      {idx === 0 ? '126' : idx === 1 ? '58' : '2,941'}
                    </motion.p>
                  </div>
                ))}
              </div>
              <div className="mt-4 h-28 rounded-lg border border-white/10 bg-gradient-to-r from-indigo-500/20 via-violet-500/10 to-emerald-500/20 p-4">
                <svg viewBox="0 0 320 60" className="h-full w-full">
                  <path
                    d="M0,48 C38,42 62,35 90,38 C122,41 145,19 176,24 C213,31 235,8 263,14 C286,19 301,9 320,6"
                    fill="none"
                    stroke="url(#lineGradient)"
                    strokeWidth="3"
                  />
                  <defs>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#818cf8" />
                      <stop offset="55%" stopColor="#a78bfa" />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <motion.div {...reveal} className="mb-8">
          <h2 className="text-2xl font-semibold md:text-3xl">Purpose-built for every role</h2>
          <p className="mt-2 text-slate-300">A premium, role-first experience designed for execution speed.</p>
        </motion.div>
        <div className="grid gap-4 md:grid-cols-3">
          {featureCards.map((card, idx) => {
            const Icon = card.icon;
            const point = glow[card.id] ?? { x: 50, y: 50 };
            return (
              <motion.div
                key={card.id}
                {...reveal}
                transition={{ ...reveal.transition, delay: idx * 0.06 }}
                className={card.span}
                onMouseMove={(e) => {
                  const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                  setGlow((prev) => ({
                    ...prev,
                    [card.id]: {
                      x: ((e.clientX - rect.left) / rect.width) * 100,
                      y: ((e.clientY - rect.top) / rect.height) * 100,
                    },
                  }));
                }}
              >
                <Card className="relative h-full overflow-hidden border-white/10 bg-white/5 backdrop-blur-md transition-all hover:border-indigo-400/40 hover:bg-white/[0.08]">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-70"
                    style={{
                      background: `radial-gradient(280px circle at ${point.x}% ${point.y}%, rgba(99,102,241,0.24), transparent 60%)`,
                    }}
                  />
                  <CardHeader className="relative">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Icon className="h-5 w-5 text-violet-300" />
                      {card.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="relative text-sm text-slate-300">{card.description}</CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-14 lg:grid-cols-2">
        <motion.div {...reveal}>
          <Card className="border-white/10 bg-white/5 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-xl">Interactive Syllabus Hierarchy Explorer</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeHierarchy} onValueChange={setActiveHierarchy}>
                <TabsList className="grid w-full grid-cols-3 bg-slate-800/80">
                  {hierarchyTabs.map((tab) => (
                    <TabsTrigger key={tab.id} value={tab.id}>
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              <motion.div layout className="mt-5 rounded-xl border border-white/10 bg-slate-900/70 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-400">Learning Path</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span>Class 10</span>
                  <ChevronRight className="h-4 w-4 text-slate-500" />
                  <span>Mathematics</span>
                  <ChevronRight className="h-4 w-4 text-slate-500" />
                  <span>Chapter 1</span>
                  <Badge className="ml-1 bg-emerald-500/20 text-emerald-300">{activeNode.progress}% Completed</Badge>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    key={activeNode.id}
                    initial={{ width: 0 }}
                    animate={{ width: `${activeNode.progress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                  />
                </div>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.08 }}>
          <Card className="border-white/10 bg-white/5 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-xl">Metrics & Live Progress Analytics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Daily Report Completion', value: '84%', progress: 84, color: 'bg-emerald-500' },
                { label: 'Admin Review Throughput', value: '67%', progress: 67, color: 'bg-indigo-500' },
                { label: 'Submission Quality Score', value: '92%', progress: 92, color: 'bg-violet-500' },
              ].map((item, index) => (
                <div key={item.label} className="rounded-lg border border-white/10 bg-slate-900/70 p-3">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-300">{item.label}</span>
                    <span className="font-semibold">{item.value}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${item.progress}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: index * 0.12 }}
                      className={`h-full ${item.color}`}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-20">
        <motion.div {...reveal} className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center backdrop-blur-md md:p-12">
          <h3 className="text-2xl font-semibold md:text-3xl">Launch Smarter School Operations Today</h3>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
            Move from manual reporting chaos to real-time institutional clarity with one secure SaaS platform.
          </p>
          <div className="mx-auto mt-7 flex max-w-xl flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Enter your work email"
              className="border-white/20 bg-slate-900/70 text-slate-100 placeholder:text-slate-400"
            />
            <Link href="/signup" className="sm:w-auto">
              <Button className="w-full bg-indigo-600 hover:bg-indigo-500">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/login" className="sm:w-auto">
              <Button variant="outline" className="w-full border-white/20 bg-white/5 hover:bg-white/10">
                Login
              </Button>
            </Link>
          </div>
          <p className="mt-4 inline-flex items-center text-xs text-slate-400">
            <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-400" />
            Enterprise-ready. Secure by design. No backend changes required.
          </p>
        </motion.div>
      </section>

      <Footer />
    </main>
  );
}