import { PrismaClient, Role, UserStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const DEMO_PASSWORD = '12345678';

async function createUser(
  email: string,
  name: string,
  role: Role,
  schoolId?: string
) {
  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 12);

  return prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      name,
      role,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      schoolId,
    },
    create: {
      email,
      password: hashedPassword,
      name,
      role,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      schoolId,
    },
  });
}

async function main() {
  await prisma.notification.deleteMany();
  await prisma.reportEntry.deleteMany();
  await prisma.dailyReport.deleteMany();
  await prisma.report.deleteMany();
  await prisma.schedulePeriod.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.classTeacher.deleteMany();
  await prisma.classSubject.deleteMany();
  await prisma.teacherProfile.deleteMany();
  await prisma.adminProfile.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.class.deleteMany();
  await prisma.user.deleteMany();
  await prisma.school.deleteMany();

  const school = await prisma.school.create({
    data: {
      name: 'Demo International School',
      address: '123 Education Lane',
      email: 'contact@demoschool.edu',
      phone: '+1-555-0100',
    },
  });

  const superAdmin = await createUser(
    'superadmin@example.com',
    'Super Admin',
    Role.SUPER_ADMIN
  );

  const admin = await createUser(
    'admin@example.com',
    'School Admin',
    Role.ADMIN,
    school.id
  );

  await prisma.adminProfile.create({
    data: {
      userId: admin.id,
      schoolId: school.id,
      position: 'Principal',
    },
  });

  const teacher1 = await createUser(
    'teacher1@example.com',
    'John Teacher',
    Role.TEACHER,
    school.id
  );
  const teacher2 = await createUser(
    'teacher2@example.com',
    'Sarah Teacher',
    Role.TEACHER,
    school.id
  );

  const teacherProfile1 = await prisma.teacherProfile.create({
    data: {
      userId: teacher1.id,
      subject: 'Mathematics',
      bio: 'Demo math teacher',
    },
  });
  const teacherProfile2 = await prisma.teacherProfile.create({
    data: {
      userId: teacher2.id,
      subject: 'Science',
      bio: 'Demo science teacher',
    },
  });

  const class1 = await prisma.class.create({
    data: {
      name: '8',
      section: 'A',
      schoolId: school.id,
    },
  });
  const class2 = await prisma.class.create({
    data: {
      name: '9',
      section: 'B',
      schoolId: school.id,
    },
  });

  const math = await prisma.subject.create({
    data: { name: 'Mathematics', schoolId: school.id, code: 'MATH' },
  });
  const science = await prisma.subject.create({
    data: { name: 'Science', schoolId: school.id, code: 'SCI' },
  });

  await prisma.classSubject.createMany({
    data: [
      { classId: class1.id, subjectId: math.id },
      { classId: class2.id, subjectId: science.id },
    ],
  });

  await prisma.classTeacher.createMany({
    data: [
      { classId: class1.id, teacherProfileId: teacherProfile1.id },
      { classId: class2.id, teacherProfileId: teacherProfile2.id },
    ],
  });

  await prisma.subscription.create({
    data: {
      schoolId: school.id,
      plan: 'PRO',
      status: 'ACTIVE',
      billingCycle: 'MONTHLY',
      amount: 99,
    },
  });

  const reportDate = new Date();
  reportDate.setHours(0, 0, 0, 0);
  const submittedAt = new Date();

  const daily1 = await prisma.dailyReport.create({
    data: {
      teacherId: teacher1.id,
      adminId: admin.id,
      schoolId: school.id,
      reportDate,
      submittedAt,
      status: 'SUBMITTED',
    },
  });
  await prisma.reportEntry.create({
    data: {
      reportId: daily1.id,
      classId: class1.id,
      subjectId: math.id,
      description: 'Completed chapter exercises and class discussion on linear equations.',
      isCompleted: true,
    },
  });

  const daily2 = await prisma.dailyReport.create({
    data: {
      teacherId: teacher2.id,
      adminId: admin.id,
      schoolId: school.id,
      reportDate,
      submittedAt,
      status: 'SUBMITTED',
    },
  });
  await prisma.reportEntry.create({
    data: {
      reportId: daily2.id,
      classId: class2.id,
      subjectId: science.id,
      description: 'Explained speed and velocity with examples and lab preview.',
      isCompleted: true,
    },
  });

  console.log('Seed completed successfully.');
  console.log('Super Admin: superadmin@example.com / 12345678');
  console.log('Admin: admin@example.com / 12345678');
  console.log('Teacher 1: teacher1@example.com / 12345678');
  console.log('Teacher 2: teacher2@example.com / 12345678');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });



//   Super Admin: superadmin@example.com / 12345678
// Admin: admin@example.com / 12345678
// Teacher 1: teacher1@example.com / 12345678
// Teacher 2: teacher2@example.com / 12345678