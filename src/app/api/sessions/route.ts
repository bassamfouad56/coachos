/**
 * Training Sessions API Route
 * Handles creating and listing training sessions
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Validation schema for creating a session
const exerciseSchema = z.object({
  name: z.string().min(1, "Exercise name is required"),
  sets: z.number().min(1).optional(),
  reps: z.number().min(1).optional(),
  weight: z.number().min(0).optional(),
  unit: z.enum(["lbs", "kg"]).optional(),
  duration: z.number().min(1).optional(),
  distance: z.number().min(0).optional(),
  notes: z.string().optional(),
});

const createSessionSchema = z.object({
  clientId: z.string().min(1, "Client ID is required"),
  date: z.string().datetime("Invalid date format"),
  type: z.string().min(1, "Session type is required"),
  duration: z.number().min(1, "Duration must be at least 1 minute"),
  exercises: z.array(exerciseSchema).optional(),
  notes: z.string().optional(),
  aiNotes: z.string().optional(),
});

/**
 * GET /api/sessions
 * List all training sessions for the authenticated coach
 */
export async function GET(request: NextRequest) {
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

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const clientId = searchParams.get("clientId");
    const type = searchParams.get("type");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    // Build where clause
    const where: any = {
      coachId: coach.id,
    };

    if (clientId) {
      where.clientId = clientId;
    }

    if (type) {
      where.type = type;
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = new Date(startDate);
      }
      if (endDate) {
        where.date.lte = new Date(endDate);
      }
    }

    // Fetch sessions with pagination
    const [sessions, totalCount] = await Promise.all([
      db.trainingSession.findMany({
        where,
        skip: offset,
        take: limit,
        orderBy: { date: "desc" },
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
      db.trainingSession.count({ where }),
    ]);

    // Format response
    const formattedSessions = sessions.map((session) => ({
      id: session.id,
      date: session.date,
      type: session.type,
      duration: session.duration,
      exercises: session.exercises,
      notes: session.notes,
      aiNotes: session.aiNotes,
      client: {
        id: session.client.id,
        name: session.client.user.name,
        email: session.client.user.email,
        image: session.client.user.image,
      },
      createdAt: session.createdAt,
    }));

    return NextResponse.json({
      success: true,
      data: {
        sessions: formattedSessions,
        pagination: {
          total: totalCount,
          limit,
          offset,
          hasMore: offset + limit < totalCount,
        },
      },
    });
  } catch (error) {
    console.error("Get sessions error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to fetch sessions",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/sessions
 * Create a new training session
 */
export async function POST(request: NextRequest) {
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

    // Parse and validate request body
    const body = await request.json();
    const data = createSessionSchema.parse(body);

    // Verify that the client belongs to this coach
    const coachClient = await db.coachClient.findUnique({
      where: {
        coachId_clientId: {
          coachId: coach.id,
          clientId: data.clientId,
        },
      },
    });

    if (!coachClient) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Client not found or doesn't belong to you",
            code: "CLIENT_NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Create training session
    const trainingSession = await db.trainingSession.create({
      data: {
        coachId: coach.id,
        clientId: data.clientId,
        date: new Date(data.date),
        type: data.type,
        duration: data.duration,
        exercises: data.exercises || [],
        notes: data.notes,
        aiNotes: data.aiNotes,
      },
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
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          session: {
            id: trainingSession.id,
            date: trainingSession.date,
            type: trainingSession.type,
            duration: trainingSession.duration,
            exercises: trainingSession.exercises,
            notes: trainingSession.notes,
            aiNotes: trainingSession.aiNotes,
            client: {
              id: trainingSession.client.id,
              name: trainingSession.client.user.name,
              email: trainingSession.client.user.email,
              image: trainingSession.client.user.image,
            },
            createdAt: trainingSession.createdAt,
          },
          message: "Session logged successfully",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create session error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Invalid input data",
            code: "VALIDATION_ERROR",
            details: error.errors,
          },
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to create session",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
