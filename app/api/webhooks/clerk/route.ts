import { verifyWebhook } from '@clerk/nextjs/webhooks';
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  let evt;
  try {
    evt = await verifyWebhook(req);
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error verifying webhook', { status: 400 });
  }

  if (
    evt.type === 'subscriptionItem.active' ||
    evt.type === 'subscriptionItem.updated' ||
    evt.type === 'subscriptionItem.canceled' ||
    evt.type === 'subscriptionItem.ended' ||
    evt.type === 'subscriptionItem.upcoming'
  ) {
    const { payer, plan, status } = evt.data;
    const orgId = payer?.organization_id;
    const slug = plan?.slug;

    // Only orgs carry a plan in our schema; skip personal (user-level) payers.
    if (orgId && slug) {
      const isActiveOrUpcoming = status === 'active' || status === 'upcoming';
      if (isActiveOrUpcoming) {
        await prisma.organization.updateMany({
          where: { id: orgId },
          data: { plan: slug },
        });
      }
    }
  }

  return new Response('Webhook received', { status: 200 });
}
