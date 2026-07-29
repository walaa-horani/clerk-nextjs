import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, MessageSquareHeart } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-8 text-center bg-gradient-to-br from-background via-muted/50 to-background">
      <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
          <MessageSquareHeart className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-balance">
          Capture Feedback, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">Build Better Products</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
          FeedbackHub gives your company a beautiful, public-facing board to collect feature requests and prioritize what your customers actually want.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          <Link href="/sign-up">
            <Button size="lg" className="w-full sm:w-auto font-medium text-base h-12 px-8 rounded-full shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow">
              Get Started for Free <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Link href="/pricing">
            <Button size="lg" variant="outline" className="w-full sm:w-auto font-medium text-base h-12 px-8 rounded-full">
              View Pricing
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
