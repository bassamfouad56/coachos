import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_CONFIG, SUBSCRIPTION_TIERS } from "@/lib/constants";
import {
  Brain,
  Users,
  TrendingUp,
  Zap,
  Check,
  ArrowRight,
  BarChart3,
  Lock,
  Globe,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6" />
            <span className="text-xl font-bold">{APP_CONFIG.name}</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="#features"
              className="text-sm font-medium hover:underline"
            >
              Features
            </Link>
            <Link
              href="#pricing"
              className="text-sm font-medium hover:underline"
            >
              Pricing
            </Link>
            <Link
              href="/auth/signin"
              className="text-sm font-medium hover:underline"
            >
              Sign In
            </Link>
            <Link href="/auth/signup">
              <Button>Get Started</Button>
            </Link>
          </nav>
          {/* Mobile menu button */}
          <div className="md:hidden">
            <Link href="/auth/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container flex flex-col items-center justify-center gap-8 py-24 text-center md:py-32">
        <div className="inline-flex items-center gap-2 rounded-full border bg-muted px-4 py-1.5 text-sm">
          <Zap className="h-4 w-4" />
          <span>AI-Powered Coaching Platform</span>
        </div>

        <h1 className="max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
          Transform How You{" "}
          <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
            Coach & Grow
          </span>
        </h1>

        <p className="max-w-2xl text-lg text-muted-foreground sm:text-xl">
          Track client progress, leverage AI insights, and build your brand.
          The all-in-one platform that helps coaches deliver exceptional
          results.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Link href="/auth/signup">
            <Button size="lg" className="gap-2">
              Start Free Trial
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="#features">
            <Button size="lg" variant="outline">
              Learn More
            </Button>
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>Free 14-day trial</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>No credit card required</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container py-24">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Everything You Need to Succeed
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Powerful features designed to help you deliver exceptional coaching
            results.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex flex-col gap-4 rounded-lg border p-6 transition-shadow hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="bg-muted/50 py-24">
        <div className="container">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Simple, Transparent Pricing
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Choose the plan that fits your coaching business
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Free Tier */}
            <div className="flex flex-col rounded-lg border bg-background p-8">
              <h3 className="text-2xl font-bold">
                {SUBSCRIPTION_TIERS.FREE.name}
              </h3>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-bold">$0</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="mt-4 text-muted-foreground">
                Perfect for getting started
              </p>
              <ul className="mt-8 flex-1 space-y-4">
                {SUBSCRIPTION_TIERS.FREE.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link href="/auth/signup" className="mt-8">
                <Button variant="outline" className="w-full">
                  Start Free
                </Button>
              </Link>
            </div>

            {/* Pro Tier */}
            <div className="relative flex flex-col rounded-lg border-2 border-primary bg-background p-8">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-sm text-primary-foreground">
                Most Popular
              </div>
              <h3 className="text-2xl font-bold">
                {SUBSCRIPTION_TIERS.PRO.name}
              </h3>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-bold">
                  ${SUBSCRIPTION_TIERS.PRO.price}
                </span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="mt-4 text-muted-foreground">For serious coaches</p>
              <ul className="mt-8 flex-1 space-y-4">
                {SUBSCRIPTION_TIERS.PRO.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link href="/auth/signup" className="mt-8">
                <Button className="w-full">Start Free Trial</Button>
              </Link>
            </div>

            {/* Enterprise Tier */}
            <div className="flex flex-col rounded-lg border bg-background p-8">
              <h3 className="text-2xl font-bold">
                {SUBSCRIPTION_TIERS.ENTERPRISE.name}
              </h3>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-bold">
                  ${SUBSCRIPTION_TIERS.ENTERPRISE.price}
                </span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="mt-4 text-muted-foreground">For growing teams</p>
              <ul className="mt-8 flex-1 space-y-4">
                {SUBSCRIPTION_TIERS.ENTERPRISE.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link href="/auth/signup" className="mt-8">
                <Button variant="outline" className="w-full">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-24">
        <div className="flex flex-col items-center justify-center gap-8 rounded-2xl border bg-muted/50 p-12 text-center">
          <h2 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Ready to Transform Your Coaching Business?
          </h2>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Join hundreds of coaches who are already using {APP_CONFIG.name} to
            deliver exceptional results.
          </p>
          <Link href="/auth/signup">
            <Button size="lg" className="gap-2">
              Start Your Free Trial
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="container py-12">
          <div className="grid gap-8 lg:grid-cols-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Brain className="h-6 w-6" />
                <span className="text-lg font-bold">{APP_CONFIG.name}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                AI-powered coaching platform for modern coaches.
              </p>
            </div>
            <div>
              <h3 className="mb-4 text-sm font-semibold">Product</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li>
                  <Link href="#features" className="hover:text-foreground">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="#pricing" className="hover:text-foreground">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-sm font-semibold">Company</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li>
                  <Link href="/about" className="hover:text-foreground">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-foreground">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-sm font-semibold">Legal</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li>
                  <Link href="/privacy" className="hover:text-foreground">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-foreground">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground">
            <p>
              © {new Date().getFullYear()} {APP_CONFIG.companyName}. All rights
              reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: Users,
    title: "Client Management",
    description:
      "Track unlimited clients with detailed profiles, progress metrics, and comprehensive history.",
  },
  {
    icon: Brain,
    title: "AI-Powered Insights",
    description:
      "Get intelligent recommendations based on client patterns and proven methodologies.",
  },
  {
    icon: BarChart3,
    title: "Progress Tracking",
    description:
      "Monitor weight, body composition, measurements, and custom metrics with visual charts.",
  },
  {
    icon: TrendingUp,
    title: "Session Logging",
    description:
      "Log training sessions with voice-to-text support and automatic pattern recognition.",
  },
  {
    icon: Globe,
    title: "Brand Building",
    description:
      "Create your public profile with custom branding and subdomain (coach-you.coachos.com).",
  },
  {
    icon: Lock,
    title: "Secure & Private",
    description:
      "Enterprise-grade security with complete data isolation and GDPR compliance.",
  },
];
