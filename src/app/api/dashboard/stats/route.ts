/**
 * Dashboard Statistics API
 * Provides overview metrics for coach dashboard
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    // Check authentication
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "Unauthorized", code: "UNAUTHORIZED" },
        },
        { status: 401 }
      );
    }

    // Get coach profile
    const coach = await db.coach.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!coach) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Coach profile not found",
            code: "COACH_NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Calculate date ranges
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Fetch statistics in parallel
    const [
      totalClients,
      activeClients,
      sessionsThisWeek,
      sessionsThisMonth,
      recentSessions,
      recentClients,
    ] = await Promise.all([
      // Total clients
      db.coachClient.count({
        where: { coachId: coach.id },
      }),

      // Active clients
      db.coachClient.count({
        where: {
          coachId: coach.id,
          status: "ACTIVE",
        },
      }),

      // Sessions this week
      db.trainingSession.count({
        where: {
          coachId: coach.id,
          date: { gte: startOfWeek },
        },
      }),

      // Sessions this month
      db.trainingSession.count({
        where: {
          coachId: coach.id,
          date: { gte: startOfMonth },
        },
      }),

      // Recent sessions (last 5)
      db.trainingSession.findMany({
        where: { coachId: coach.id },
        take: 5,
        orderBy: { date: "desc" },
        include: {
          client: {
            include: {
              user: {
                select: {
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      }),

      // Recently added clients (last 5)
      db.coachClient.findMany({
        where: {
          coachId: coach.id,
          status: "ACTIVE",
        },
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          client: {
            include: {
              user: {
                select: {
                  name: true,
                  email: true,
                  image: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalClients,
          activeClients,
          sessionsThisWeek,
          sessionsThisMonth,
        },
        recentSessions: recentSessions.map((session) => ({
          id: session.id,
          date: session.date,
          type: session.type,
          duration: session.duration,
          clientName: session.client.user.name,
          clientEmail: session.client.user.email,
        })),
        recentClients: recentClients.map((coachClient) => ({
          id: coachClient.client.id,
          name: coachClient.client.user.name,
          email: coachClient.client.user.email,
          image: coachClient.client.user.image,
          joinedAt: coachClient.createdAt,
          status: coachClient.status,
        })),
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to fetch dashboard statistics",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
