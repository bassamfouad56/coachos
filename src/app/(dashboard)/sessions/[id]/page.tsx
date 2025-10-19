/**
 * Session Detail Page
 * Detailed view of a training session with all exercises
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatDistanceToNow, format } from "date-fns";
import {
  ArrowLeft,
  Loader2,
  Calendar,
  Clock,
  User,
  Edit,
  Trash2,
  Dumbbell,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
  weight?: number;
  unit?: string;
  duration?: number;
  distance?: number;
  notes?: string;
}

interface SessionData {
  id: string;
  date: Date;
  type: string;
  duration: number;
  exercises: Exercise[];
  notes: string | null;
  aiNotes: string | null;
  client: {
    id: string;
    name: string;
    email: string;
    image: string | null;
  };
  createdAt: Date;
  updatedAt: Date;
}

export default function SessionDetailPage() {
  const params = useParams();
  const sessionId = params.id as string;

  const [session, setSession] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSession() {
      try {
        const response = await fetch(`/api/sessions/${sessionId}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error?.message || "Failed to fetch session");
        }

        setSession(result.data.session);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    }

    fetchSession();
  }, [sessionId]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link href="/sessions">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Error Loading Session</h1>
            <p className="text-muted-foreground">
              {error || "Unable to load session data"}
            </p>
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            <Button asChild>
              <Link href="/sessions">Back to Sessions</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link href="/sessions">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>

          <div>
            <h1 className="text-3xl font-bold">{session.type}</h1>
            <p className="text-muted-foreground">
              {format(new Date(session.date), "EEEE, MMMM d, yyyy")}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/sessions/${session.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </div>
      </div>

      {/* Session Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Client Info */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Client</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={session.client.image || undefined} />
                <AvatarFallback>
                  {session.client.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{session.client.name}</p>
                <Button
                  asChild
                  variant="link"
                  className="h-auto p-0 text-xs text-muted-foreground"
                >
                  <Link href={`/clients/${session.client.id}`}>View Profile</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Session Type */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Session Type</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{session.type}</div>
            <p className="text-xs text-muted-foreground">
              {session.exercises.length} exercises
            </p>
          </CardContent>
        </Card>

        {/* Duration */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{session.duration} min</div>
            <p className="text-xs text-muted-foreground">
              Logged{" "}
              {formatDistanceToNow(new Date(session.createdAt), {
                addSuffix: true,
              })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Exercises */}
      <Card>
        <CardHeader>
          <CardTitle>Exercises Performed</CardTitle>
          <CardDescription>
            Detailed breakdown of all exercises in this session
          </CardDescription>
        </CardHeader>
        <CardContent>
          {session.exercises.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <Dumbbell className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No exercises recorded for this session
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {session.exercises.map((exercise, index) => (
                <div key={index}>
                  {index > 0 && <Separator className="my-6" />}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{exercise.name}</h3>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {exercise.sets && (
                            <Badge variant="outline">
                              {exercise.sets} sets
                            </Badge>
                          )}
                          {exercise.reps && (
                            <Badge variant="outline">
                              {exercise.reps} reps
                            </Badge>
                          )}
                          {exercise.weight && (
                            <Badge variant="outline">
                              {exercise.weight} {exercise.unit || "kg"}
                            </Badge>
                          )}
                          {exercise.duration && (
                            <Badge variant="outline">
                              {exercise.duration} min
                            </Badge>
                          )}
                          {exercise.distance && (
                            <Badge variant="outline">
                              {exercise.distance} km
                            </Badge>
                          )}
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        #{index + 1}
                      </span>
                    </div>

                    {exercise.notes && (
                      <div className="rounded-lg bg-muted p-3">
                        <p className="text-sm text-muted-foreground">
                          {exercise.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Session Notes */}
      {(session.notes || session.aiNotes) && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Coach Notes */}
          {session.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Coach Notes</CardTitle>
                <CardDescription>Observations from this session</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{session.notes}</p>
              </CardContent>
            </Card>
          )}

          {/* AI Notes */}
          {session.aiNotes && (
            <Card>
              <CardHeader>
                <CardTitle>AI Insights</CardTitle>
                <CardDescription>Automatically generated insights</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{session.aiNotes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Session Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Session Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Session ID:</span>
            <span className="font-mono text-xs">{session.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created:</span>
            <span>
              {format(new Date(session.createdAt), "MMM d, yyyy 'at' h:mm a")}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Last Updated:</span>
            <span>
              {format(new Date(session.updatedAt), "MMM d, yyyy 'at' h:mm a")}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
