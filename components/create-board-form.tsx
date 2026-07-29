'use client';

import { useActionState } from 'react';
import { createBoard } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle } from 'lucide-react';

export function CreateBoardForm() {
  const [state, formAction, isPending] = useActionState(createBoard, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Board Name</Label>
        <Input id="name" name="name" placeholder="e.g., Feature Requests" required />
      </div>
      {state?.error && (
        <p className="text-sm text-destructive">{state.error}</p>
      )}
      <Button type="submit" className="w-full" disabled={isPending}>
        <PlusCircle className="mr-2 h-4 w-4" />
        {isPending ? 'Creating...' : 'Create Board'}
      </Button>
    </form>
  );
}
