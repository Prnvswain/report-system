"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const featureCards = [
  { title: "Unified workflow", description: "Manage schedules, reports and notifications from one clean dashboard." },
  { title: "School analytics", description: "Track completion, teacher activity, and attendance in real time." },
  { title: "Secure access", description: "Role-based access controls and modern login flows keep teams safe." },
];

const productStats = [
  { label: "Trusted schools", value: "1,200+" },
  { label: "Daily reports", value: "8,400" },
  { label: "Active teachers", value: "3,700" },
];

const heroActions = [
  { label: "Get started free", href: "/login", primary: true },
  { label: "Talk to sales", href: "/login", primary: false },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#EEF2F8] text-gray-900">
      <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#1a73e8]/10 to-transparent" />
      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-12 flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white/80 px-6 py-4 shadow-sm shadow-slate-200/80 backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1A73E8] text-white text-lg font-semibold shadow-sm">
              TR
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900">TeacherReport</p>
              <p className="text-sm text-gray-500">Premium school operations</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
            <Link href="#features" className="rounded-2xl px-3 py-2 hover:bg-gray-50 hover:text-gray-900 transition">Features</Link>
            <Link href="#insights" className="rounded-2xl px-3 py-2 hover:bg-gray-50 hover:text-gray-900 transition">Insights</Link>
            <Link href="#pricing" className="rounded-2xl px-3 py-2 hover:bg-gray-50 hover:text-gray-900 transition">Pricing</Link>
            <Link href="/login" className="rounded-2xl bg-gray-100 px-4 py-2 text-gray-700 hover:bg-gray-200 transition">Sign in</Link>
          </div>
        </nav>

        <section className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8E4FF] bg-[#E8EEFF] px-4 py-2 text-sm font-semibold text-[#1A73E8]">
              Modern SaaS workflow for schools
            </div>
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold tracking-tight text-gray-900 sm:text-5xl">
                A premium light dashboard for teacher reports and schedule management.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-gray-600">
                Create a cleaner, more readable experience for education teams with a modern workspace designed for professionalism, speed, and trust.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              {heroActions.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className={
                    action.primary
                      ? "inline-flex items-center justify-center rounded-2xl bg-[#1A73E8] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1558B0] hover:shadow-md"
                      : "inline-flex items-center justify-center rounded-2xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                  }
                >
                  {action.label}
                </Link>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {productStats.map((stat) => (
                <div key={stat.label} className="rounded-3xl border border-gray-200 bg-white px-5 py-6 shadow-sm hover:shadow-md transition">
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  <p className="mt-2 text-sm text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-gray-200 bg-white p-8 shadow-sm hover:shadow-md transition-all">
            <div className="rounded-[28px] bg-[#F5F8FF] p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1A73E8]">Dashboard preview</p>
                  <h2 className="mt-3 text-2xl font-semibold text-gray-900">All your school data in one place</h2>
                </div>
                <span className="inline-flex rounded-full bg-[#E8EEFF] px-3 py-1 text-xs font-semibold text-[#1A73E8]">Live</span>
              </div>
              <div className="space-y-4">
                <div className="rounded-3xl border border-gray-200 bg-white p-4">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Today's schedule</span>
                    <span className="rounded-full bg-[#E8EEFF] px-3 py-1 text-xs font-semibold text-[#1A73E8]">Active</span>
                  </div>
                  <div className="mt-3 text-4xl font-semibold text-gray-900">8 classes</div>
                </div>
                <div className="rounded-3xl border border-gray-200 bg-white p-4">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Report completion</span>
                    <span className="text-sm font-semibold text-gray-700">94%</span>
                  </div>
                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full w-[94%] rounded-full bg-[#1A73E8]" />
                  </div>
                </div>
                <div className="rounded-3xl border border-gray-200 bg-white p-4">
                  <div className="text-sm text-gray-500">Upcoming tasks</div>
                  <ul className="mt-4 space-y-3 text-sm text-gray-600">
                    <li className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3">
                      <span>Review teacher reports</span>
                      <span className="text-[#1A73E8] font-semibold">2h</span>
                    </li>
                    <li className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3">
                      <span>Finalize schedule</span>
                      <span className="text-[#1A73E8] font-semibold">Today</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mt-20 space-y-8">
          <div className="space-y-4 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#1A73E8]">Features</p>
            <h2 className="text-3xl font-semibold text-gray-900 sm:text-4xl">Designed for modern school teams</h2>
            <p className="mx-auto max-w-2xl text-base text-gray-600">
              A professional interface built for readability, control, and trust. Everything is optimized for fast decision making and calm workflows.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featureCards.map((feature) => (
              <div key={feature.title} className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
                <h3 className="text-lg font-semibold text-gray-900">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="pricing" className="mt-20 rounded-[32px] border border-gray-200 bg-white p-10 shadow-sm hover:shadow-md">
          <div className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#1A73E8]">Start now</p>
              <h2 className="mt-3 text-3xl font-semibold text-gray-900 sm:text-4xl">Ready to bring clarity to your school operations?</h2>
              <p className="mt-4 max-w-xl text-base text-gray-600">
                Start with a free plan, then upgrade only when your team is ready for more intelligence and admin control.
              </p>
            </div>
            <div className="space-y-4">
              <div className="rounded-3xl border border-gray-200 bg-[#F5F8FF] p-6">
                <p className="text-sm font-semibold text-[#1A73E8]">Free setup</p>
                <p className="mt-2 text-sm text-gray-600">Basic scheduling and reports for small teams.</p>
              </div>
              <div className="rounded-3xl border border-gray-200 bg-white p-6">
                <p className="text-sm font-semibold text-gray-900">Premium insights</p>
                <p className="mt-2 text-sm text-gray-600">Advanced analytics, workflows and admin controls.</p>
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-20 border-t border-gray-200 pt-8 text-sm text-gray-500">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#1A73E8] text-white font-semibold">TR</div>
              <span>© 2026 Teacher Report System</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="#" className="hover:text-gray-900 transition">Privacy</Link>
              <Link href="#" className="hover:text-gray-900 transition">Terms</Link>
              <Link href="#" className="hover:text-gray-900 transition">Contact</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
