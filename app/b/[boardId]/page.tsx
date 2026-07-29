import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { createPost, upvotePost } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronUp, MessageSquarePlus } from 'lucide-react';

export default async function BoardPage({ params }: { params: Promise<{ boardId: string }> }) {
  const { boardId } = await params;

  // Try fetching board and posts. Handle missing DB gracefully if unconfigured.
  let board = null;
  let dbError = false;

  try {
    board = await prisma.board.findUnique({
      where: { id: boardId },
      include: {
        posts: {
          orderBy: { votes: 'desc' },
        },
      },
    });
  } catch (error) {
    console.error('Failed to fetch board:', error);
    dbError = true;
  }

  if (!board && !dbError) {
    notFound();
  }

  return (
    <div className="container mx-auto p-6 max-w-5xl mt-10">
      {dbError ? (
        <div className="bg-destructive/10 text-destructive p-4 rounded-md mb-8">
          <strong>Database Error:</strong> Please set up your DATABASE_URL to view boards.
        </div>
      ) : (
        <>
          <div className="mb-10 border-b pb-6">
            <h1 className="text-4xl font-extrabold tracking-tight">{board?.name}</h1>
            <p className="text-muted-foreground mt-2 text-lg">Feature requests and feedback</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-6">
              <h2 className="text-2xl font-semibold mb-4">Requests ({board?.posts.length || 0})</h2>
              
              {board?.posts.map((post) => (
                <Card key={post.id} className="flex flex-row p-4 items-start gap-4 hover:shadow-md transition-shadow">
                  <form action={upvotePost.bind(null, post.id, board.id)} className="flex flex-col items-center p-2 bg-muted/30 rounded-md min-w-16 border">
                    <Button type="submit" variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                      <ChevronUp className="h-5 w-5" />
                    </Button>
                    <span className="font-bold text-lg">{post.votes}</span>
                  </form>
                  <div className="flex-1">
                    <h3 className="font-semibold text-xl mb-1">{post.title}</h3>
                    <p className="text-muted-foreground">{post.description}</p>
                  </div>
                </Card>
              ))}

              {board?.posts.length === 0 && (
                <div className="text-center p-12 bg-muted/20 border-2 border-dashed rounded-lg">
                  <MessageSquarePlus className="mx-auto h-12 w-12 text-muted-foreground mb-4 opacity-50" />
                  <h3 className="text-lg font-medium">No posts yet</h3>
                  <p className="text-muted-foreground">Be the first to share a feature request!</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle>Submit a Request</CardTitle>
                  <CardDescription>What should we build next?</CardDescription>
                </CardHeader>
                <CardContent>
                  <form action={createPost} className="space-y-4">
                    <input type="hidden" name="boardId" value={board?.id} />
                    <div className="space-y-2">
                      <Label htmlFor="title">Title</Label>
                      <Input id="title" name="title" placeholder="Short, descriptive title" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Details</Label>
                      <textarea 
                        id="description" 
                        name="description" 
                        required
                        className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="Please provide any details..."
                      />
                    </div>
                    <Button type="submit" className="w-full">Submit Request</Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
