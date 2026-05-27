import { Navbar } from '@/components/landing/navbar';
import { Hero } from '@/components/landing/hero';
import { Features } from '@/components/landing/features';
import { Pricing } from '@/components/landing/pricing';
import { Testimonials } from '@/components/landing/testimonials';
import { FAQ } from '@/components/landing/faq';
import { Footer } from '@/components/landing/footer';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Features />
      <Pricing />
      <Testimonials />
      <FAQ />
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Ready to transform your school?</h2>
          <p className="mt-4 text-muted-foreground">
            Join hundreds of schools using TeacherReport today.
          </p>
          <Link href="/signup" className="mt-8 inline-block">
            <Button size="lg">Start Your Free Trial</Button>
          </Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}
