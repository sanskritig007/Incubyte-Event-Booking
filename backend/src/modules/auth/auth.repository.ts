import prisma from '../../config/db';

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
}

export function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
  });
}

export function createUser(data: CreateUserInput) {
  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: data.password,
      role: 'USER',
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
}
