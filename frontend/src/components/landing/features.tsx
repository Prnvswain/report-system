'use client';

import { motion } from 'framer-motion';
import {
  BarChart3,
  Clock,
  FileSpreadsheet,
  Shield,
  Upload,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: Clock,
    title: 'Today\'s Schedule',
    description: 'Teachers see their daily periods automatically from the database schedule.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Period-wise Reports',
    description: 'Submit what was taught, homework, and attendance for each class period.',
  },
  {
    icon: Upload,
    title: 'CSV/Excel Upload',
    description: 'Import timetables with validation, preview, and conflict detection.',
  },
  {
    icon: Zap,
    title: 'Auto Schedule Generator',
    description: 'Generate weekly timetables with no overlapping teacher periods.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Track reports, teachers, and school performance at a glance.',
  },
  {
    icon: Shield,
    title: 'Role-based Access',
    description: 'Secure JWT auth with admin, teacher, and super admin roles.',
  },
];

export function Features() {
  return (
    <section id="features" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold md:text-4xl text-gray-900">Everything your school needs</h2>
          <p className="mt-4 text-gray-600">
            Powerful features designed for administrators and teachers.
          </p>
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group rounded-2xl border border-gray-200 bg-white p-6 transition-shadow hover:shadow-md"
            >
              <feature.icon className="mb-4 h-10 w-10 text-[#1A73E8] transition-transform group-hover:scale-110" />
              <h3 className="text-lg font-semibold text-gray-900">{feature.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
