import Link from "next/link";
import { Brain } from "lucide-react";
import { APP_CONFIG } from "@/lib/constants";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left side - Branding */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-blue-600 to-violet-600 p-12 text-white">
        <Link href="/" className="flex items-center gap-2">
          <Brain className="h-8 w-8" />
          <span className="text-2xl font-bold">{APP_CONFIG.name}</span>
        </Link>

        <div className="space-y-6">
          <h2 className="text-4xl font-bold leading-tight">
            Transform How You Coach & Grow
          </h2>
          <p className="text-lg text-blue-100">
            Join thousands of coaches using AI-powered insights to deliver
            exceptional results.
          </p>
          <div className="space-y-4 pt-8">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-white/20 p-1 mt-1">
                <div className="rounded-full bg-white h-2 w-2" />
              </div>
              <div>
                <h3 className="font-semibold">AI-Powered Insights</h3>
                <p className="text-sm text-blue-100">
                  Get intelligent recommendations based on proven patterns
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-white/20 p-1 mt-1">
                <div className="rounded-full bg-white h-2 w-2" />
              </div>
              <div>
                <h3 className="font-semibold">Unlimited Clients</h3>
                <p className="text-sm text-blue-100">
                  Track all your clients with comprehensive progress monitoring
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-white/20 p-1 mt-1">
                <div className="rounded-full bg-white h-2 w-2" />
              </div>
              <div>
                <h3 className="font-semibold">Build Your Brand</h3>
                <p className="text-sm text-blue-100">
                  Custom subdomain and public profile to showcase your work
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-sm text-blue-100">
          © {new Date().getFullYear()} {APP_CONFIG.companyName}. All rights
          reserved.
        </div>
      </div>

      {/* Right side - Auth form */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
