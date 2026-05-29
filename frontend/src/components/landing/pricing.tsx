'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

const plans = [
  {
    name: 'Basic',
    price: '$29',
    period: '/month',
    description: 'For small schools getting started',
    features: ['Up to 20 teachers', 'Schedule management', 'Daily reports', 'Email support'],
  },
  {
    name: 'Pro',
    price: '$79',
    period: '/month',
    description: 'For growing schools',
    features: ['Up to 100 teachers', 'CSV/Excel upload', 'Analytics dashboard', 'Export PDF/CSV', 'Priority support'],
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large institutions',
    features: ['Unlimited teachers', 'Multi-school support', 'Custom integrations', 'Dedicated account manager', 'SLA guarantee'],
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="bg-gray-50 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold md:text-4xl text-gray-900">Simple, transparent pricing</h2>
          <p className="mt-4 text-gray-600">Choose the plan that fits your school.</p>
        </div>
        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className={plan.popular ? 'border-primary shadow-lg ring-1 ring-primary' : ''}>
                <CardHeader>
                  {plan.popular && (
                    <span className="mb-2 w-fit rounded-full bg-primary px-3 py-0.5 text-xs text-primary-foreground">
                      Most Popular
                    </span>
                  )}
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="pt-4">
                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                    <span className="ml-2 text-gray-600">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {plan.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-600" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/signup" className="mt-6 block">
                    <Button className="w-full" variant={plan.popular ? 'default' : 'outline'}>
                      Get Started
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
