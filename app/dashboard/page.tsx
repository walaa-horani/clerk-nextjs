import { auth, clerkClient } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { CreateOrganization } from '@clerk/nextjs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreateBoardForm } from '@/components/create-board-form';
import Link from 'next/link';

export default async function DashboardPage() {
  const { orgId } = await auth();

  if (!orgId) {
    return (
      <div className="max-w-md mx-auto mt-20">
        <h2 className="text-2xl font-bold mb-4 text-center">Create an Organization to continue</h2>
        <p className="text-muted-foreground text-center mb-8">
          FeedbackHub is built for companies to gather feedback. Create an organization to get started.
        </p>
        <CreateOrganization afterCreateOrganizationUrl="/dashboard" />
      </div>
    );
  }

  // Lazy Sync: Update the organization in the database
  let isPro = false;
  try {
    const client = await clerkClient();
    const clerkOrg = await client.organizations.getOrganization({ organizationId: orgId });

    // Plan is kept in sync by the /api/webhooks/clerk subscriptionItem handler,
    // not here — has() reads a session JWT that can lag behind a just-completed checkout.
    const org = await prisma.organization.upsert({
      where: { id: orgId },
      update: { name: clerkOrg.name },
      create: { id: orgId, name: clerkOrg.name },
    });

    isPro = org.plan === 'pro';
  } catch (error) {
    console.error('Failed to sync organization:', error);
  }

  // They have an orgId, fetch their boards.
  // We'll wrap this in a try/catch so the UI still renders if DB is not connected yet.
  let boards: any[] = [];
  let dbError = false;
  try {
    boards = await prisma.board.findMany({
      where: { orgId },
      orderBy: { createdAt: 'desc' },
    });
  } catch (error) {
    console.error('Failed to fetch boards:', error);
    dbError = true;
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl mt-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your Boards</h1>
          <p className="text-muted-foreground mt-1">Manage feedback boards for your organization.</p>
        </div>
        {!isPro && (
          <Link href="/pricing">
            <Button variant="outline">Upgrade Plan</Button>
          </Link>
        )}
      </div>

      {dbError && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-md mb-8">
          <strong>Database Connection Error:</strong> Please set up your DATABASE_URL to see your boards.
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-dashed border-2 bg-transparent hover:bg-muted/20 transition-colors">
          <CardHeader>
            <CardTitle>Create New Board</CardTitle>
            <CardDescription>Setup a new public feedback board</CardDescription>
          </CardHeader>
          <CardContent>
            <CreateBoardForm />
          </CardContent>
        </Card>

        {boards.map((board) => (
          <Card key={board.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{board.name}</CardTitle>
              <CardDescription>Created on {new Date(board.createdAt).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto flex gap-2">
              <Link href={`/b/${board.id}`} className="w-full">
                <Button variant="secondary" className="w-full">View Public Board</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
