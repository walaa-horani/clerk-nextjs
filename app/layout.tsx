import type { Metadata } from 'next'
import { ClerkProvider, Show, SignInButton, SignUpButton, UserButton, OrganizationSwitcher } from '@clerk/nextjs'
import { shadcn } from '@clerk/ui/themes'
import { Geist, Geist_Mono, Inter, Roboto } from 'next/font/google'
import Link from 'next/link'
import './globals.css'
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const robotoHeading = Roboto({ weight: ['400', '700'], subsets:['latin'],variable:'--font-heading'});

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'FeedbackHub',
  description: 'Manage your feature requests',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable, robotoHeading.variable)}>
      <body className="min-h-full flex flex-col">
        <ClerkProvider appearance={{ theme: shadcn }}>
          <header className="flex justify-between items-center p-4 gap-4 h-16 border-b bg-background text-foreground">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl tracking-tight">FeedbackHub</span>
            </div>
            <div className="flex items-center gap-4">
              <Show when="signed-out">
                <SignInButton />
                <SignUpButton>
                  <button className="bg-primary text-primary-foreground rounded-md font-medium text-sm h-10 px-4 cursor-pointer">
                    Sign Up
                  </button>
                </SignUpButton>
              </Show>
              <Show when="signed-in">
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm">Dashboard</Button>
                </Link>
                <OrganizationSwitcher
                  hidePersonal={true}
                  afterSelectOrganizationUrl="/dashboard"
                  afterLeaveOrganizationUrl="/dashboard"
                  afterCreateOrganizationUrl="/dashboard"
                />
                <UserButton />
              </Show>
            </div>
          </header>
          {children}
        </ClerkProvider>
      </body>
    </html>
  )
}