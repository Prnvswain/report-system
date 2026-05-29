import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-gray-200 py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <p className="text-lg font-bold text-gray-900">TeacherReport</p>
            <p className="mt-1 text-sm text-gray-600">
              Daily reports & schedule management for schools.
            </p>
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="#features" className="hover:text-gray-900 transition-colors">Features</Link>
            <Link href="#pricing" className="hover:text-gray-900 transition-colors">Pricing</Link>
            <Link href="/login" className="hover:text-gray-900 transition-colors">Login</Link>
            <Link href="/signup" className="hover:text-gray-900 transition-colors">Sign Up</Link>
          </div>
        </div>
        <p className="mt-8 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Teacher Report System. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
