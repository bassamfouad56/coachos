/**
 * Log New Session Page
 * Form to log a new training session with exercises
 */

"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, Plus, Trash2, Mic } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";

// Form validation schema
const exerciseSchema = z.object({
  name: z.string().min(1, "Exercise name is required"),
  sets: z.coerce.number().min(1).optional().or(z.literal("")),
  reps: z.coerce.number().min(1).optional().or(z.literal("")),
  weight: z.coerce.number().min(0).optional().or(z.literal("")),
  unit: z.enum(["lbs", "kg"]).optional(),
  duration: z.coerce.number().min(1).optional().or(z.literal("")),
  distance: z.coerce.number().min(0).optional().or(z.literal("")),
  notes: z.string().optional(),
});

const logSessionSchema = z.object({
  clientId: z.string().min(1, "Client is required"),
  date: z.string().min(1, "Date is required"),
  type: z.string().min(1, "Session type is required"),
  duration: z.coerce.number().min(1, "Duration must be at least 1 minute"),
  exercises: z.array(exerciseSchema).optional(),
  notes: z.string().optional(),
});

type LogSessionInput = z.infer<typeof logSessionSchema>;

interface Client {
  id: string;
  name: string;
}

export default function LogSessionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedClientId = searchParams.get("client");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    control,
  } = useForm<LogSessionInput>({
    resolver: zodResolver(logSessionSchema),
    defaultValues: {
      clientId: preselectedClientId || "",
      date: new Date().toISOString().split("T")[0],
      type: "Strength Training",
      duration: 60,
      exercises: [],
      notes: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "exercises",
  });

  const selectedClientId = watch("clientId");
  const selectedType = watch("type");

  // Fetch clients on mount
  useEffect(() => {
    async function fetchClients() {
      try {
        const response = await fetch("/api/clients");
        const result = await response.json();

        if (response.ok) {
          setClients(
            result.data.clients.map((c: any) => ({ id: c.id, name: c.name }))
          );
        }
      } catch (err) {
        console.error("Failed to fetch clients:", err);
      } finally {
        setLoadingClients(false);
      }
    }

    fetchClients();
  }, []);

  const onSubmit = async (data: LogSessionInput) => {
    setIsLoading(true);
    setError(null);

    try {
      // Format data for API
      const payload = {
        clientId: data.clientId,
        date: new Date(data.date).toISOString(),
        type: data.type,
        duration: Number(data.duration),
        exercises: data.exercises?.map((ex) => ({
          name: ex.name,
          sets: ex.sets ? Number(ex.sets) : undefined,
          reps: ex.reps ? Number(ex.reps) : undefined,
          weight: ex.weight ? Number(ex.weight) : undefined,
          unit: ex.unit || "kg",
          duration: ex.duration ? Number(ex.duration) : undefined,
          distance: ex.distance ? Number(ex.distance) : undefined,
          notes: ex.notes || undefined,
        })),
        notes: data.notes || undefined,
      };

      const response = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error?.message || "Failed to log session");
        setIsLoading(false);
        return;
      }

      // Redirect to sessions list or client detail page
      router.push(`/sessions/${result.data.session.id}`);
    } catch (err) {
      setError("An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const addExercise = () => {
    append({
      name: "",
      sets: "" as any,
      reps: "" as any,
      weight: "" as any,
      unit: "kg",
      duration: "" as any,
      distance: "" as any,
      notes: "",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/sessions">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Log Training Session</h1>
          <p className="text-muted-foreground">
            Record a training session with your client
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
            <CardTitle>Session Details</CardTitle>
            <CardDescription>Basic information about the session</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Client Selection */}
              <div className="space-y-2">
                <Label htmlFor="clientId">
                  Client <span className="text-destructive">*</span>
                </Label>
                {loadingClients ? (
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading clients...</span>
                  </div>
                ) : (
                  <Select
                    value={selectedClientId}
                    onValueChange={(value) => setValue("clientId", value)}
                    disabled={isLoading || !!preselectedClientId}
                  >
                    <SelectTrigger id="clientId">
                      <SelectValue placeholder="Select a client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {errors.clientId && (
                  <p className="text-sm text-destructive">
                    {errors.clientId.message}
                  </p>
                )}
              </div>

              {/* Date */}
              <div className="space-y-2">
                <Label htmlFor="date">
                  Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="date"
                  type="date"
                  disabled={isLoading}
                  {...register("date")}
                />
                {errors.date && (
                  <p className="text-sm text-destructive">{errors.date.message}</p>
                )}
              </div>

              {/* Type */}
              <div className="space-y-2">
                <Label htmlFor="type">
                  Session Type <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={selectedType}
                  onValueChange={(value) => setValue("type", value)}
                  disabled={isLoading}
                >
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Strength Training">
                      Strength Training
                    </SelectItem>
                    <SelectItem value="Cardio">Cardio</SelectItem>
                    <SelectItem value="HIIT">HIIT</SelectItem>
                    <SelectItem value="Yoga">Yoga</SelectItem>
                    <SelectItem value="Pilates">Pilates</SelectItem>
                    <SelectItem value="CrossFit">CrossFit</SelectItem>
                    <SelectItem value="Sports">Sports</SelectItem>
                    <SelectItem value="Stretching">Stretching</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && (
                  <p className="text-sm text-destructive">{errors.type.message}</p>
                )}
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <Label htmlFor="duration">
                  Duration (minutes) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  placeholder="60"
                  disabled={isLoading}
                  {...register("duration")}
                />
                {errors.duration && (
                  <p className="text-sm text-destructive">
                    {errors.duration.message}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Exercises */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Exercises</CardTitle>
                <CardDescription>Track exercises performed in this session</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addExercise}
                disabled={isLoading}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Exercise
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No exercises added yet. Click "Add Exercise" to get started.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {fields.map((field, index) => (
                  <div key={field.id}>
                    {index > 0 && <Separator className="my-6" />}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Exercise {index + 1}</h4>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => remove(index)}
                          disabled={isLoading}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        {/* Exercise Name */}
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor={`exercises.${index}.name`}>
                            Exercise Name <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id={`exercises.${index}.name`}
                            placeholder="e.g., Barbell Squat"
                            disabled={isLoading}
                            {...register(`exercises.${index}.name`)}
                          />
                          {errors.exercises?.[index]?.name && (
                            <p className="text-sm text-destructive">
                              {errors.exercises[index]?.name?.message}
                            </p>
                          )}
                        </div>

                        {/* Sets */}
                        <div className="space-y-2">
                          <Label htmlFor={`exercises.${index}.sets`}>Sets</Label>
                          <Input
                            id={`exercises.${index}.sets`}
                            type="number"
                            min="1"
                            placeholder="3"
                            disabled={isLoading}
                            {...register(`exercises.${index}.sets`)}
                          />
                        </div>

                        {/* Reps */}
                        <div className="space-y-2">
                          <Label htmlFor={`exercises.${index}.reps`}>Reps</Label>
                          <Input
                            id={`exercises.${index}.reps`}
                            type="number"
                            min="1"
                            placeholder="10"
                            disabled={isLoading}
                            {...register(`exercises.${index}.reps`)}
                          />
                        </div>

                        {/* Weight */}
                        <div className="space-y-2">
                          <Label htmlFor={`exercises.${index}.weight`}>Weight</Label>
                          <Input
                            id={`exercises.${index}.weight`}
                            type="number"
                            min="0"
                            step="0.5"
                            placeholder="60"
                            disabled={isLoading}
                            {...register(`exercises.${index}.weight`)}
                          />
                        </div>

                        {/* Unit */}
                        <div className="space-y-2">
                          <Label htmlFor={`exercises.${index}.unit`}>Unit</Label>
                          <Select
                            value={watch(`exercises.${index}.unit`) || "kg"}
                            onValueChange={(value) =>
                              setValue(`exercises.${index}.unit`, value as any)
                            }
                            disabled={isLoading}
                          >
                            <SelectTrigger id={`exercises.${index}.unit`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="kg">kg</SelectItem>
                              <SelectItem value="lbs">lbs</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Notes */}
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor={`exercises.${index}.notes`}>Notes</Label>
                          <Input
                            id={`exercises.${index}.notes`}
                            placeholder="e.g., Good form, increase weight next time"
                            disabled={isLoading}
                            {...register(`exercises.${index}.notes`)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Session Notes */}
        <Card>
          <CardHeader>
            <CardTitle>Session Notes</CardTitle>
            <CardDescription>
              Add any additional observations or notes about the session
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="e.g., Client seemed energetic today, good progress on squats..."
                rows={6}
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
            Log Session
          </Button>
        </div>
      </form>
    </div>
  );
}
