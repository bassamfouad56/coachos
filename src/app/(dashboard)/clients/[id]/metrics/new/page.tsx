/**
 * Add Client Metrics Page
 * Form to record body measurements and metrics
 */

"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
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

// Form validation schema
const addMetricSchema = z.object({
  // Body Composition
  weight: z.coerce.number().positive().optional().or(z.literal("")),
  bodyFat: z.coerce.number().min(0).max(100).optional().or(z.literal("")),
  muscleMass: z.coerce.number().positive().optional().or(z.literal("")),
  visceralFat: z.coerce.number().min(0).optional().or(z.literal("")),
  bmr: z.coerce.number().positive().optional().or(z.literal("")),
  bmi: z.coerce.number().positive().optional().or(z.literal("")),

  // Measurements (cm)
  chest: z.coerce.number().positive().optional().or(z.literal("")),
  waist: z.coerce.number().positive().optional().or(z.literal("")),
  hips: z.coerce.number().positive().optional().or(z.literal("")),
  thighs: z.coerce.number().positive().optional().or(z.literal("")),
  arms: z.coerce.number().positive().optional().or(z.literal("")),

  // Date and notes
  recordedAt: z.string().optional(),
  notes: z.string().optional(),
});

type AddMetricInput = z.infer<typeof addMetricSchema>;

export default function AddMetricPage() {
  const router = useRouter();
  const params = useParams();
  const clientId = params.id as string;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddMetricInput>({
    resolver: zodResolver(addMetricSchema),
    defaultValues: {
      recordedAt: new Date().toISOString().split("T")[0],
    },
  });

  const onSubmit = async (data: AddMetricInput) => {
    setIsLoading(true);
    setError(null);

    try {
      // Format data for API
      const payload = {
        clientId,
        weight: data.weight ? Number(data.weight) : undefined,
        bodyFat: data.bodyFat ? Number(data.bodyFat) : undefined,
        muscleMass: data.muscleMass ? Number(data.muscleMass) : undefined,
        visceralFat: data.visceralFat ? Number(data.visceralFat) : undefined,
        bmr: data.bmr ? Number(data.bmr) : undefined,
        bmi: data.bmi ? Number(data.bmi) : undefined,
        chest: data.chest ? Number(data.chest) : undefined,
        waist: data.waist ? Number(data.waist) : undefined,
        hips: data.hips ? Number(data.hips) : undefined,
        thighs: data.thighs ? Number(data.thighs) : undefined,
        arms: data.arms ? Number(data.arms) : undefined,
        recordedAt: data.recordedAt
          ? new Date(data.recordedAt).toISOString()
          : new Date().toISOString(),
        notes: data.notes || undefined,
      };

      const response = await fetch("/api/metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error?.message || "Failed to record metrics");
        setIsLoading(false);
        return;
      }

      // Redirect back to client detail page
      router.push(`/clients/${clientId}`);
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
          <Link href={`/clients/${clientId}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Record Metrics</h1>
          <p className="text-muted-foreground">
            Track body composition and measurements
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
        {/* Date */}
        <Card>
          <CardHeader>
            <CardTitle>Recording Date</CardTitle>
            <CardDescription>When were these metrics recorded?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="recordedAt">Date</Label>
              <Input
                id="recordedAt"
                type="date"
                disabled={isLoading}
                {...register("recordedAt")}
              />
              {errors.recordedAt && (
                <p className="text-sm text-destructive">
                  {errors.recordedAt.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Body Composition */}
        <Card>
          <CardHeader>
            <CardTitle>Body Composition</CardTitle>
            <CardDescription>
              InBody scanner or similar measurement data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Weight */}
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  placeholder="75.5"
                  disabled={isLoading}
                  {...register("weight")}
                />
                {errors.weight && (
                  <p className="text-sm text-destructive">
                    {errors.weight.message}
                  </p>
                )}
              </div>

              {/* Body Fat % */}
              <div className="space-y-2">
                <Label htmlFor="bodyFat">Body Fat (%)</Label>
                <Input
                  id="bodyFat"
                  type="number"
                  step="0.1"
                  placeholder="18.5"
                  disabled={isLoading}
                  {...register("bodyFat")}
                />
                {errors.bodyFat && (
                  <p className="text-sm text-destructive">
                    {errors.bodyFat.message}
                  </p>
                )}
              </div>

              {/* Muscle Mass */}
              <div className="space-y-2">
                <Label htmlFor="muscleMass">Muscle Mass (kg)</Label>
                <Input
                  id="muscleMass"
                  type="number"
                  step="0.1"
                  placeholder="45.2"
                  disabled={isLoading}
                  {...register("muscleMass")}
                />
                {errors.muscleMass && (
                  <p className="text-sm text-destructive">
                    {errors.muscleMass.message}
                  </p>
                )}
              </div>

              {/* Visceral Fat */}
              <div className="space-y-2">
                <Label htmlFor="visceralFat">Visceral Fat Level</Label>
                <Input
                  id="visceralFat"
                  type="number"
                  step="0.1"
                  placeholder="8.5"
                  disabled={isLoading}
                  {...register("visceralFat")}
                />
                {errors.visceralFat && (
                  <p className="text-sm text-destructive">
                    {errors.visceralFat.message}
                  </p>
                )}
              </div>

              {/* BMR */}
              <div className="space-y-2">
                <Label htmlFor="bmr">BMR (kcal)</Label>
                <Input
                  id="bmr"
                  type="number"
                  step="1"
                  placeholder="1650"
                  disabled={isLoading}
                  {...register("bmr")}
                />
                {errors.bmr && (
                  <p className="text-sm text-destructive">{errors.bmr.message}</p>
                )}
              </div>

              {/* BMI */}
              <div className="space-y-2">
                <Label htmlFor="bmi">BMI</Label>
                <Input
                  id="bmi"
                  type="number"
                  step="0.1"
                  placeholder="23.5"
                  disabled={isLoading}
                  {...register("bmi")}
                />
                {errors.bmi && (
                  <p className="text-sm text-destructive">{errors.bmi.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Body Measurements */}
        <Card>
          <CardHeader>
            <CardTitle>Body Measurements</CardTitle>
            <CardDescription>Circumference measurements in centimeters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Chest */}
              <div className="space-y-2">
                <Label htmlFor="chest">Chest (cm)</Label>
                <Input
                  id="chest"
                  type="number"
                  step="0.1"
                  placeholder="95.5"
                  disabled={isLoading}
                  {...register("chest")}
                />
                {errors.chest && (
                  <p className="text-sm text-destructive">
                    {errors.chest.message}
                  </p>
                )}
              </div>

              {/* Waist */}
              <div className="space-y-2">
                <Label htmlFor="waist">Waist (cm)</Label>
                <Input
                  id="waist"
                  type="number"
                  step="0.1"
                  placeholder="82.0"
                  disabled={isLoading}
                  {...register("waist")}
                />
                {errors.waist && (
                  <p className="text-sm text-destructive">
                    {errors.waist.message}
                  </p>
                )}
              </div>

              {/* Hips */}
              <div className="space-y-2">
                <Label htmlFor="hips">Hips (cm)</Label>
                <Input
                  id="hips"
                  type="number"
                  step="0.1"
                  placeholder="98.5"
                  disabled={isLoading}
                  {...register("hips")}
                />
                {errors.hips && (
                  <p className="text-sm text-destructive">{errors.hips.message}</p>
                )}
              </div>

              {/* Thighs */}
              <div className="space-y-2">
                <Label htmlFor="thighs">Thighs (cm)</Label>
                <Input
                  id="thighs"
                  type="number"
                  step="0.1"
                  placeholder="55.0"
                  disabled={isLoading}
                  {...register("thighs")}
                />
                {errors.thighs && (
                  <p className="text-sm text-destructive">
                    {errors.thighs.message}
                  </p>
                )}
              </div>

              {/* Arms */}
              <div className="space-y-2">
                <Label htmlFor="arms">Arms (cm)</Label>
                <Input
                  id="arms"
                  type="number"
                  step="0.1"
                  placeholder="32.5"
                  disabled={isLoading}
                  {...register("arms")}
                />
                {errors.arms && (
                  <p className="text-sm text-destructive">{errors.arms.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
            <CardDescription>
              Any additional observations or context
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="e.g., Client feeling strong, good energy levels..."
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
            Record Metrics
          </Button>
        </div>
      </form>
    </div>
  );
}
