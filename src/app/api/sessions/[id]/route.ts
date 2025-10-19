/**
 * Individual Session API Route
 * Handles fetching, updating, and deleting a specific training session
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Validation schema for updating a session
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

const updateSessionSchema = z.object({
  date: z.string().datetime().optional(),
  type: z.string().min(1).optional(),
  duration: z.number().min(1).optional(),
  exercises: z.array(exerciseSchema).optional(),
  notes: z.string().optional(),
  aiNotes: z.string().optional(),
});

/**
 * GET /api/sessions/[id]
 * Get a specific training session's details
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Fetch training session
    const trainingSession = await db.trainingSession.findUnique({
      where: {
        id: params.id,
        coachId: coach.id, // Ensure session belongs to this coach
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

    if (!trainingSession) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Session not found",
            code: "SESSION_NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Format response
    const sessionData = {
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
      updatedAt: trainingSession.updatedAt,
    };

    return NextResponse.json({
      success: true,
      data: { session: sessionData },
    });
  } catch (error) {
    console.error("Get session error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to fetch session",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/sessions/[id]
 * Update a training session
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const data = updateSessionSchema.parse(body);

    // Check if session exists and belongs to this coach
    const existingSession = await db.trainingSession.findUnique({
      where: {
        id: params.id,
        coachId: coach.id,
      },
    });

    if (!existingSession) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Session not found",
            code: "SESSION_NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Update training session
    const updatedSession = await db.trainingSession.update({
      where: {
        id: params.id,
      },
      data: {
        date: data.date ? new Date(data.date) : undefined,
        type: data.type,
        duration: data.duration,
        exercises: data.exercises,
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

    return NextResponse.json({
      success: true,
      data: {
        session: {
          id: updatedSession.id,
          date: updatedSession.date,
          type: updatedSession.type,
          duration: updatedSession.duration,
          exercises: updatedSession.exercises,
          notes: updatedSession.notes,
          aiNotes: updatedSession.aiNotes,
          client: {
            id: updatedSession.client.id,
            name: updatedSession.client.user.name,
            email: updatedSession.client.user.email,
            image: updatedSession.client.user.image,
          },
          createdAt: updatedSession.createdAt,
          updatedAt: updatedSession.updatedAt,
        },
        message: "Session updated successfully",
      },
    });
  } catch (error) {
    console.error("Update session error:", error);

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
          message: "Failed to update session",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/sessions/[id]
 * Delete a training session
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check if session exists and belongs to this coach
    const existingSession = await db.trainingSession.findUnique({
      where: {
        id: params.id,
        coachId: coach.id,
      },
    });

    if (!existingSession) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Session not found",
            code: "SESSION_NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Delete training session
    await db.trainingSession.delete({
      where: {
        id: params.id,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        message: "Session deleted successfully",
      },
    });
  } catch (error) {
    console.error("Delete session error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to delete session",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
