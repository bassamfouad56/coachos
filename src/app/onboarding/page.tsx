"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Check, Brain } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { coachOnboardingSchema, type CoachOnboardingInput } from "@/lib/validations";
import { COACH_SPECIALTIES, APP_CONFIG } from "@/lib/constants";
import { slugify, isValidSubdomain } from "@/lib/utils";

const STEPS = [
  { id: 1, name: "Profile", description: "Tell us about yourself" },
  { id: 2, name: "Subdomain", description: "Choose your unique URL" },
  { id: 3, name: "Specialties", description: "What do you coach?" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subdomainAvailable, setSubdomainAvailable] = useState<boolean | null>(
    null
  );
  const [checkingSubdomain, setCheckingSubdomain] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CoachOnboardingInput>({
    resolver: zodResolver(coachOnboardingSchema),
    defaultValues: {
      specialties: [],
    },
  });

  const watchedName = watch("name");
  const watchedSubdomain = watch("subdomain");
  const watchedSpecialties = watch("specialties");

  // Auto-generate subdomain from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setValue("name", name);

    if (name && !watchedSubdomain) {
      const suggested = slugify(name);
      setValue("subdomain", suggested);
      checkSubdomainAvailability(suggested);
    }
  };

  // Check subdomain availability
  const checkSubdomainAvailability = async (subdomain: string) => {
    if (!subdomain || !isValidSubdomain(subdomain)) {
      setSubdomainAvailable(null);
      return;
    }

    setCheckingSubdomain(true);

    try {
      const response = await fetch(
        `/api/coach/check-subdomain?subdomain=${subdomain}`
      );
      const data = await response.json();
      setSubdomainAvailable(data.available);
    } catch (err) {
      setSubdomainAvailable(null);
    } finally {
      setCheckingSubdomain(false);
    }
  };

  const handleSubdomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const subdomain = slugify(e.target.value);
    setValue("subdomain", subdomain);
    checkSubdomainAvailability(subdomain);
  };

  const toggleSpecialty = (specialty: string) => {
    const current = watchedSpecialties || [];
    if (current.includes(specialty)) {
      setValue(
        "specialties",
        current.filter((s) => s !== specialty)
      );
    } else {
      setValue("specialties", [...current, specialty]);
    }
  };

  const onSubmit = async (data: CoachOnboardingInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/coach/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error?.message || "An error occurred");
        setIsLoading(false);
        return;
      }

      // Redirect to dashboard
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError("An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const canProceedToStep2 = watchedName && watchedName.length >= 2;
  const canProceedToStep3 =
    watchedSubdomain &&
    isValidSubdomain(watchedSubdomain) &&
    subdomainAvailable === true;
  const canSubmit = watchedSpecialties && watchedSpecialties.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="mb-4 flex justify-center">
            <Brain className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Welcome to {APP_CONFIG.name}</h1>
          <p className="mt-2 text-muted-foreground">
            Let&apos;s set up your coaching profile
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-12">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex flex-1 items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                      currentStep > step.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : currentStep === step.id
                        ? "border-primary bg-background text-primary"
                        : "border-muted bg-background text-muted-foreground"
                    }`}
                  >
                    {currentStep > step.id ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      step.id
                    )}
                  </div>
                  <div className="mt-2 text-center">
                    <div className="text-sm font-medium">{step.name}</div>
                    <div className="text-xs text-muted-foreground hidden sm:block">
                      {step.description}
                    </div>
                  </div>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`mx-4 h-0.5 flex-1 ${
                      currentStep > step.id ? "bg-primary" : "bg-muted"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="rounded-lg border bg-card p-8">
            {/* Step 1: Profile */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold">
                    Tell us about yourself
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    This information will be displayed on your public profile
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      {...register("name")}
                      onChange={handleNameChange}
                    />
                    {errors.name && (
                      <p className="text-sm text-destructive">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio (optional)</Label>
                    <textarea
                      id="bio"
                      rows={4}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      placeholder="Tell potential clients about your experience and approach to coaching..."
                      {...register("bio")}
                    />
                    {errors.bio && (
                      <p className="text-sm text-destructive">
                        {errors.bio.message}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {watch("bio")?.length || 0} / 500 characters
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Subdomain */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold">
                    Choose your unique URL
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    This will be your public profile URL
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="subdomain">Subdomain *</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="subdomain"
                        placeholder="your-name"
                        {...register("subdomain")}
                        onChange={handleSubdomainChange}
                      />
                      <span className="text-sm text-muted-foreground">
                        .{APP_CONFIG.domain}
                      </span>
                    </div>
                    {errors.subdomain && (
                      <p className="text-sm text-destructive">
                        {errors.subdomain.message}
                      </p>
                    )}
                    {checkingSubdomain && (
                      <p className="text-sm text-muted-foreground">
                        Checking availability...
                      </p>
                    )}
                    {!checkingSubdomain && subdomainAvailable === true && (
                      <p className="text-sm text-green-600">
                        ✓ Subdomain is available!
                      </p>
                    )}
                    {!checkingSubdomain && subdomainAvailable === false && (
                      <p className="text-sm text-destructive">
                        ✗ Subdomain is already taken
                      </p>
                    )}
                  </div>

                  {watchedSubdomain && isValidSubdomain(watchedSubdomain) && (
                    <div className="rounded-lg border bg-muted p-4">
                      <p className="text-sm font-medium">Your profile URL:</p>
                      <p className="mt-1 text-sm text-primary">
                        https://{watchedSubdomain}.{APP_CONFIG.domain}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Specialties */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold">
                    What do you specialize in?
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Select up to 5 specialties (minimum 1)
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {COACH_SPECIALTIES.map((specialty) => {
                    const isSelected =
                      watchedSpecialties?.includes(specialty.value) || false;
                    const isDisabled =
                      !isSelected &&
                      (watchedSpecialties?.length || 0) >= 5;

                    return (
                      <button
                        key={specialty.value}
                        type="button"
                        onClick={() => toggleSpecialty(specialty.value)}
                        disabled={isDisabled}
                        className={`rounded-lg border p-4 text-left transition-colors ${
                          isSelected
                            ? "border-primary bg-primary/10"
                            : isDisabled
                            ? "border-muted bg-muted/50 opacity-50 cursor-not-allowed"
                            : "border-muted hover:border-primary/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">
                            {specialty.label}
                          </span>
                          {isSelected && (
                            <Check className="h-4 w-4 text-primary" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {errors.specialties && (
                  <p className="text-sm text-destructive">
                    {errors.specialties.message}
                  </p>
                )}

                <p className="text-sm text-muted-foreground">
                  Selected: {watchedSpecialties?.length || 0} / 5
                </p>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="mt-8 flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
                disabled={currentStep === 1 || isLoading}
              >
                Back
              </Button>

              {currentStep < STEPS.length ? (
                <Button
                  type="button"
                  onClick={() =>
                    setCurrentStep((prev) => Math.min(STEPS.length, prev + 1))
                  }
                  disabled={
                    isLoading ||
                    (currentStep === 1 && !canProceedToStep2) ||
                    (currentStep === 2 && !canProceedToStep3)
                  }
                >
                  Continue
                </Button>
              ) : (
                <Button type="submit" disabled={isLoading || !canSubmit}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Complete Setup
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
