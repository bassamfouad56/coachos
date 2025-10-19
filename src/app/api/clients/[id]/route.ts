/**
 * Individual Client API Route
 * Handles fetching, updating, and deleting a specific client
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Validation schema for updating a client
const updateClientSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE", "COMPLETED"]).optional(),
  demographics: z
    .object({
      age: z.number().min(1).max(120).optional(),
      gender: z.enum(["male", "female", "other"]).optional(),
      height: z.number().positive().optional(),
      startWeight: z.number().positive().optional(),
    })
    .optional(),
  goals: z
    .object({
      primaryGoal: z.string().optional(),
      targetWeight: z.number().positive().optional(),
      targetDate: z.string().optional(),
      notes: z.string().optional(),
    })
    .optional(),
});

/**
 * GET /api/clients/[id]
 * Get a specific client's details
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

    // Fetch client with full details
    const coachClient = await db.coachClient.findUnique({
      where: {
        coachId_clientId: {
          coachId: coach.id,
          clientId: params.id,
        },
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
            sessions: {
              where: { coachId: coach.id },
              orderBy: { date: "desc" },
              take: 10,
              select: {
                id: true,
                date: true,
                type: true,
                duration: true,
                notes: true,
              },
            },
            metrics: {
              orderBy: { recordedAt: "desc" },
              take: 10,
            },
            photos: {
              orderBy: { takenAt: "desc" },
              take: 10,
            },
            _count: {
              select: {
                sessions: true,
                metrics: true,
                photos: true,
              },
            },
          },
        },
      },
    });

    if (!coachClient) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Client not found",
            code: "CLIENT_NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Format response
    const clientData = {
      id: coachClient.client.id,
      name: coachClient.client.user.name,
      email: coachClient.client.user.email,
      image: coachClient.client.user.image,
      status: coachClient.status,
      demographics: coachClient.demographics,
      goals: coachClient.goals,
      joinedAt: coachClient.createdAt,
      stats: {
        totalSessions: coachClient.client._count.sessions,
        totalMetrics: coachClient.client._count.metrics,
        totalPhotos: coachClient.client._count.photos,
      },
      recentSessions: coachClient.client.sessions,
      recentMetrics: coachClient.client.metrics,
      recentPhotos: coachClient.client.photos,
    };

    return NextResponse.json({
      success: true,
      data: { client: clientData },
    });
  } catch (error) {
    console.error("Get client error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to fetch client",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/clients/[id]
 * Update a client's information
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
    const data = updateClientSchema.parse(body);

    // Check if relationship exists
    const existingRelationship = await db.coachClient.findUnique({
      where: {
        coachId_clientId: {
          coachId: coach.id,
          clientId: params.id,
        },
      },
    });

    if (!existingRelationship) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Client not found",
            code: "CLIENT_NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Update coach-client relationship
    const updatedCoachClient = await db.coachClient.update({
      where: {
        coachId_clientId: {
          coachId: coach.id,
          clientId: params.id,
        },
      },
      data: {
        status: data.status,
        demographics: data.demographics
          ? { ...existingRelationship.demographics, ...data.demographics }
          : undefined,
        goals: data.goals
          ? { ...existingRelationship.goals, ...data.goals }
          : undefined,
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
        client: {
          id: updatedCoachClient.client.id,
          name: updatedCoachClient.client.user.name,
          email: updatedCoachClient.client.user.email,
          image: updatedCoachClient.client.user.image,
          status: updatedCoachClient.status,
          demographics: updatedCoachClient.demographics,
          goals: updatedCoachClient.goals,
          joinedAt: updatedCoachClient.createdAt,
        },
        message: "Client updated successfully",
      },
    });
  } catch (error) {
    console.error("Update client error:", error);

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
          message: "Failed to update client",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/clients/[id]
 * Remove a client from the coach's roster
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

    // Check if relationship exists
    const existingRelationship = await db.coachClient.findUnique({
      where: {
        coachId_clientId: {
          coachId: coach.id,
          clientId: params.id,
        },
      },
    });

    if (!existingRelationship) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Client not found",
            code: "CLIENT_NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Delete coach-client relationship
    // Note: This doesn't delete the client or user, just the relationship
    await db.coachClient.delete({
      where: {
        coachId_clientId: {
          coachId: coach.id,
          clientId: params.id,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        message: "Client removed from your roster successfully",
      },
    });
  } catch (error) {
    console.error("Delete client error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to remove client",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
