/**
 * Add New Client Page
 * Form to add a new client with demographics and goals
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Form validation schema
const addClientSchema = z.object({
  // Basic Info
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),

  // Demographics (optional)
  age: z.coerce.number().min(1).max(120).optional().or(z.literal("")),
  gender: z.enum(["male", "female", "other", ""]).optional(),
  height: z.coerce.number().positive().optional().or(z.literal("")),
  startWeight: z.coerce.number().positive().optional().or(z.literal("")),

  // Goals (optional)
  primaryGoal: z.string().optional(),
  targetWeight: z.coerce.number().positive().optional().or(z.literal("")),
  targetDate: z.string().optional(),
  notes: z.string().optional(),
});

type AddClientInput = z.infer<typeof addClientSchema>;

export default function AddClientPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<AddClientInput>({
    resolver: zodResolver(addClientSchema),
  });

  const gender = watch("gender");

  const onSubmit = async (data: AddClientInput) => {
    setIsLoading(true);
    setError(null);

    try {
      // Format data for API
      const payload = {
        name: data.name,
        email: data.email,
        demographics: {
          age: data.age ? Number(data.age) : undefined,
          gender: data.gender || undefined,
          height: data.height ? Number(data.height) : undefined,
          startWeight: data.startWeight ? Number(data.startWeight) : undefined,
        },
        goals: {
          primaryGoal: data.primaryGoal || undefined,
          targetWeight: data.targetWeight ? Number(data.targetWeight) : undefined,
          targetDate: data.targetDate || undefined,
          notes: data.notes || undefined,
        },
      };

      const response = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error?.message || "Failed to add client");
        setIsLoading(false);
        return;
      }

      // Redirect to client detail page
      router.push(`/clients/${result.data.client.id}`);
    } catch (err) {
      setError("An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/clients">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Add New Client</h1>
          <p className="text-muted-foreground">
            Add a new client to your coaching roster
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>
              Enter the client's basic contact information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  disabled={isLoading}
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">
                  Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  disabled={isLoading}
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Demographics */}
        <Card>
          <CardHeader>
            <CardTitle>Demographics</CardTitle>
            <CardDescription>
              Optional information to personalize coaching
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Age */}
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="30"
                  min="1"
                  max="120"
                  disabled={isLoading}
                  {...register("age")}
                />
                {errors.age && (
                  <p className="text-sm text-destructive">{errors.age.message}</p>
                )}
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select
                  value={gender || ""}
                  onValueChange={(value) => setValue("gender", value as any)}
                  disabled={isLoading}
                >
                  <SelectTrigger id="gender">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && (
                  <p className="text-sm text-destructive">
                    {errors.gender.message}
                  </p>
                )}
              </div>

              {/* Height (cm) */}
              <div className="space-y-2">
                <Label htmlFor="height">Height (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  placeholder="175"
                  step="0.1"
                  disabled={isLoading}
                  {...register("height")}
                />
                {errors.height && (
                  <p className="text-sm text-destructive">
                    {errors.height.message}
                  </p>
                )}
              </div>

              {/* Starting Weight (kg) */}
              <div className="space-y-2">
                <Label htmlFor="startWeight">Starting Weight (kg)</Label>
                <Input
                  id="startWeight"
                  type="number"
                  placeholder="75"
                  step="0.1"
                  disabled={isLoading}
                  {...register("startWeight")}
                />
                {errors.startWeight && (
                  <p className="text-sm text-destructive">
                    {errors.startWeight.message}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Goals */}
        <Card>
          <CardHeader>
            <CardTitle>Goals & Objectives</CardTitle>
            <CardDescription>
              Set initial goals for this client
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Primary Goal */}
            <div className="space-y-2">
              <Label htmlFor="primaryGoal">Primary Goal</Label>
              <Input
                id="primaryGoal"
                type="text"
                placeholder="e.g., Lose weight, Build muscle, Improve endurance"
                disabled={isLoading}
                {...register("primaryGoal")}
              />
              {errors.primaryGoal && (
                <p className="text-sm text-destructive">
                  {errors.primaryGoal.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Target Weight */}
              <div className="space-y-2">
                <Label htmlFor="targetWeight">Target Weight (kg)</Label>
                <Input
                  id="targetWeight"
                  type="number"
                  placeholder="70"
                  step="0.1"
                  disabled={isLoading}
                  {...register("targetWeight")}
                />
                {errors.targetWeight && (
                  <p className="text-sm text-destructive">
                    {errors.targetWeight.message}
                  </p>
                )}
              </div>

              {/* Target Date */}
              <div className="space-y-2">
                <Label htmlFor="targetDate">Target Date</Label>
                <Input
                  id="targetDate"
                  type="date"
                  disabled={isLoading}
                  {...register("targetDate")}
                />
                {errors.targetDate && (
                  <p className="text-sm text-destructive">
                    {errors.targetDate.message}
                  </p>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any medical conditions, preferences, or special considerations..."
                rows={4}
                disabled={isLoading}
                {...register("notes")}
              />
              {errors.notes && (
                <p className="text-sm text-destructive">{errors.notes.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Client
          </Button>
        </div>
      </form>
    </div>
  );
}
