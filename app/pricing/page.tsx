import { PricingTable } from '@clerk/nextjs';

export default function PricingPage() {
  return (
    <div className="container mx-auto p-6 max-w-5xl mt-10">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">Choose your plan</h1>
        <p className="text-xl text-muted-foreground">Start gathering feedback today. Upgrade as you grow.</p>
      </div>

      {/* Clerk handles rendering the plans mapped in the dashboard */}
      <PricingTable for='organization' />
    </div>
  );
}
