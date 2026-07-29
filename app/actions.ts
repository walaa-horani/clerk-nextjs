'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export type CreateBoardState = { error?: string } | undefined;

export async function createBoard(_prevState: CreateBoardState, formData: FormData): Promise<CreateBoardState> {
  const { userId, orgId } = await auth();

  if (!userId || !orgId) {
    return { error: 'You must be signed in and have an active organization to create a board.' };
  }

  const name = formData.get('name') as string;

  if (!name || name.trim() === '') {
    return { error: 'Board name is required.' };
  }

  const org = await prisma.organization.findUnique({ where: { id: orgId } });
  const isPro = org?.plan === 'pro';

  if (!isPro) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const boardsCreatedToday = await prisma.board.count({
      where: { orgId, createdAt: { gte: startOfToday } },
    });

    if (boardsCreatedToday >= 1) {
      return { error: 'Free plan is limited to 1 board per day. Upgrade to Pro for unlimited boards.' };
    }
  }

  await prisma.board.create({
    data: {
      name,
      orgId,
    },
  });

  revalidatePath('/dashboard');
  redirect(`/dashboard`);
}

export async function createPost(formData: FormData) {
  const boardId = formData.get('boardId') as string;
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;

  if (!title || !description || !boardId) {
    throw new Error('Title and description are required.');
  }

  await prisma.post.create({
    data: {
      boardId,
      title,
      description,
    },
  });

  revalidatePath(`/b/${boardId}`);
}

export async function upvotePost(postId: string, boardId: string) {
  await prisma.post.update({
    where: { id: postId },
    data: {
      votes: {
        increment: 1,
      },
    },
  });

  revalidatePath(`/b/${boardId}`);
}
