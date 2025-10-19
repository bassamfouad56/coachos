/**
 * Client Detail Page
 * Comprehensive view of a client with tabs for different sections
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
  TrendingUp,
  Image as ImageIcon,
  Edit,
  MoreVertical,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";

interface ClientData {
  id: string;
  name: string;
  email: string;
  image: string | null;
  status: string;
  demographics: any;
  goals: any;
  joinedAt: Date;
  stats: {
    totalSessions: number;
    totalMetrics: number;
    totalPhotos: number;
  };
  recentSessions: Array<{
    id: string;
    date: Date;
    type: string;
    duration: number;
    notes: string | null;
  }>;
  recentMetrics: Array<{
    id: string;
    weight: number | null;
    bodyFat: number | null;
    muscleMass: number | null;
    recordedAt: Date;
  }>;
  recentPhotos: Array<{
    id: string;
    url: string;
    type: string;
    takenAt: Date;
  }>;
}

export default function ClientDetailPage() {
  const params = useParams();
  const clientId = params.id as string;

  const [client, setClient] = useState<ClientData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchClient() {
      try {
        const response = await fetch(`/api/clients/${clientId}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error?.message || "Failed to fetch client");
        }

        setClient(result.data.client);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    }

    fetchClient();
  }, [clientId]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link href="/clients">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Error Loading Client</h1>
            <p className="text-muted-foreground">
              {error || "Unable to load client data"}
            </p>
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            <Button asChild>
              <Link href="/clients">Back to Clients</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "default";
      case "INACTIVE":
        return "secondary";
      case "COMPLETED":
        return "outline";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link href="/clients">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>

          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={client.image || undefined} />
              <AvatarFallback className="text-lg">
                {client.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold">{client.name}</h1>
                <Badge variant={getStatusVariant(client.status)}>
                  {client.status}
                </Badge>
              </div>
              <p className="text-muted-foreground">{client.email}</p>
              <p className="text-sm text-muted-foreground">
                Joined{" "}
                {formatDistanceToNow(new Date(client.joinedAt), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/clients/${client.id}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Client
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/sessions/new?client=${client.id}`}>
                <Calendar className="mr-2 h-4 w-4" />
                Log Session
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              Remove Client
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{client.stats.totalSessions}</div>
            <p className="text-xs text-muted-foreground">Training sessions logged</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Metrics Tracked</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{client.stats.totalMetrics}</div>
            <p className="text-xs text-muted-foreground">Body metrics recorded</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progress Photos</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{client.stats.totalPhotos}</div>
            <p className="text-xs text-muted-foreground">Photos uploaded</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="photos">Photos</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Demographics */}
            <Card>
              <CardHeader>
                <CardTitle>Demographics</CardTitle>
                <CardDescription>Client's basic information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {client.demographics?.age && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Age:</span>
                    <span className="font-medium">{client.demographics.age} years</span>
                  </div>
                )}
                {client.demographics?.gender && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Gender:</span>
                    <span className="font-medium capitalize">
                      {client.demographics.gender}
                    </span>
                  </div>
                )}
                {client.demographics?.height && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Height:</span>
                    <span className="font-medium">{client.demographics.height} cm</span>
                  </div>
                )}
                {client.demographics?.startWeight && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Starting Weight:</span>
                    <span className="font-medium">
                      {client.demographics.startWeight} kg
                    </span>
                  </div>
                )}
                {!client.demographics ||
                  (!client.demographics.age &&
                    !client.demographics.gender &&
                    !client.demographics.height &&
                    !client.demographics.startWeight && (
                      <p className="text-sm text-muted-foreground">
                        No demographic information added
                      </p>
                    ))}
              </CardContent>
            </Card>

            {/* Goals */}
            <Card>
              <CardHeader>
                <CardTitle>Goals & Objectives</CardTitle>
                <CardDescription>What they're working towards</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {client.goals?.primaryGoal && (
                  <div>
                    <span className="text-sm text-muted-foreground">Primary Goal:</span>
                    <p className="font-medium">{client.goals.primaryGoal}</p>
                  </div>
                )}
                {client.goals?.targetWeight && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Target Weight:</span>
                    <span className="font-medium">{client.goals.targetWeight} kg</span>
                  </div>
                )}
                {client.goals?.targetDate && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Target Date:</span>
                    <span className="font-medium">
                      {format(new Date(client.goals.targetDate), "MMM d, yyyy")}
                    </span>
                  </div>
                )}
                {client.goals?.notes && (
                  <div>
                    <span className="text-sm text-muted-foreground">Notes:</span>
                    <p className="text-sm">{client.goals.notes}</p>
                  </div>
                )}
                {!client.goals ||
                  (!client.goals.primaryGoal &&
                    !client.goals.targetWeight &&
                    !client.goals.targetDate &&
                    !client.goals.notes && (
                      <p className="text-sm text-muted-foreground">No goals set yet</p>
                    ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Sessions Tab */}
        <TabsContent value="sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Training Sessions</CardTitle>
                  <CardDescription>Recent training history</CardDescription>
                </div>
                <Button asChild size="sm">
                  <Link href={`/sessions/new?client=${client.id}`}>
                    Log Session
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {client.recentSessions.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  No sessions logged yet
                </p>
              ) : (
                <div className="space-y-4">
                  {client.recentSessions.map((session, index) => (
                    <div key={session.id}>
                      {index > 0 && <Separator className="my-4" />}
                      <div className="space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{session.type}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(session.date), "MMM d, yyyy")} •{" "}
                              {session.duration} min
                            </p>
                          </div>
                          <Button asChild variant="ghost" size="sm">
                            <Link href={`/sessions/${session.id}`}>View</Link>
                          </Button>
                        </div>
                        {session.notes && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {session.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Metrics Tab */}
        <TabsContent value="metrics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Body Metrics</CardTitle>
              <CardDescription>Physical measurements over time</CardDescription>
            </CardHeader>
            <CardContent>
              {client.recentMetrics.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  No metrics recorded yet
                </p>
              ) : (
                <div className="space-y-4">
                  {client.recentMetrics.map((metric, index) => (
                    <div key={metric.id}>
                      {index > 0 && <Separator className="my-4" />}
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(metric.recordedAt), "MMM d, yyyy")}
                        </p>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          {metric.weight && (
                            <div>
                              <span className="text-muted-foreground">Weight:</span>
                              <p className="font-medium">{metric.weight} kg</p>
                            </div>
                          )}
                          {metric.bodyFat && (
                            <div>
                              <span className="text-muted-foreground">Body Fat:</span>
                              <p className="font-medium">{metric.bodyFat}%</p>
                            </div>
                          )}
                          {metric.muscleMass && (
                            <div>
                              <span className="text-muted-foreground">Muscle:</span>
                              <p className="font-medium">{metric.muscleMass} kg</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Photos Tab */}
        <TabsContent value="photos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Progress Photos</CardTitle>
              <CardDescription>Visual progress tracking</CardDescription>
            </CardHeader>
            <CardContent>
              {client.recentPhotos.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  No photos uploaded yet
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  {client.recentPhotos.map((photo) => (
                    <div key={photo.id} className="space-y-2">
                      <div className="aspect-square rounded-lg bg-muted" />
                      <div className="space-y-1">
                        <p className="text-sm font-medium capitalize">{photo.type}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(photo.takenAt), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
