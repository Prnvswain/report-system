import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
        <Link href="/" className="text-xl font-bold">
          TeacherReport
        </Link>
        <div>
          <h2 className="text-3xl font-bold leading-tight">
            Manage schedules.<br />Track teaching.<br />Empower schools.
          </h2>
          <p className="mt-4 text-primary-foreground/70">
            The all-in-one platform for daily reports and timetable management.
          </p>
        </div>
        <p className="text-sm text-primary-foreground/50">© Teacher Report System</p>
      </div>
      <div className="flex flex-1 items-center justify-center p-8">{children}</div>
    </div>
  );
}
