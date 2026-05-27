import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-border py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <p className="text-lg font-bold">TeacherReport</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Daily reports & schedule management for schools.
            </p>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="#features">Features</Link>
            <Link href="#pricing">Pricing</Link>
            <Link href="/login">Login</Link>
            <Link href="/signup">Sign Up</Link>
          </div>
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Teacher Report System. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
