/**
 * Progress Photos API Route
 * Handles uploading and managing client progress photos
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Validation schema for creating a photo record
const createPhotoSchema = z.object({
  clientId: z.string().min(1, "Client ID is required"),
  url: z.string().url("Valid URL is required"),
  type: z.enum(["front", "side", "back", "other"]),
  takenAt: z.string().datetime().optional(),
  notes: z.string().optional(),
});

/**
 * GET /api/photos
 * List progress photos for a client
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
    const limit = parseInt(searchParams.get("limit") || "100");

    if (!clientId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Client ID is required",
            code: "MISSING_PARAMETER",
          },
        },
        { status: 400 }
      );
    }

    // Verify client belongs to this coach
    const coachClient = await db.coachClient.findUnique({
      where: {
        coachId_clientId: {
          coachId: coach.id,
          clientId,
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

    // Build where clause
    const where: any = {
      clientId,
    };

    if (type) {
      where.type = type;
    }

    if (startDate || endDate) {
      where.takenAt = {};
      if (startDate) {
        where.takenAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.takenAt.lte = new Date(endDate);
      }
    }

    // Fetch photos
    const photos = await db.progressPhoto.findMany({
      where,
      take: limit,
      orderBy: { takenAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: { photos },
    });
  } catch (error) {
    console.error("Get photos error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to fetch photos",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/photos
 * Create a new progress photo record for a client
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
    const data = createPhotoSchema.parse(body);

    // Verify client belongs to this coach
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

    // Create photo record
    const photo = await db.progressPhoto.create({
      data: {
        clientId: data.clientId,
        url: data.url,
        type: data.type,
        takenAt: data.takenAt ? new Date(data.takenAt) : new Date(),
        notes: data.notes,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          photo,
          message: "Photo uploaded successfully",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create photo error:", error);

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
          message: "Failed to upload photo",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/photos/[id]
 * Delete a progress photo
 */
export async function DELETE(request: NextRequest) {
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

    // Get photo ID from query params
    const photoId = request.nextUrl.searchParams.get("id");

    if (!photoId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Photo ID is required",
            code: "MISSING_PARAMETER",
          },
        },
        { status: 400 }
      );
    }

    // Check if photo exists and belongs to coach's client
    const photo = await db.progressPhoto.findUnique({
      where: { id: photoId },
      include: {
        client: {
          include: {
            coaches: {
              where: { coachId: coach.id },
            },
          },
        },
      },
    });

    if (!photo || photo.client.coaches.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Photo not found",
            code: "PHOTO_NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Delete photo
    await db.progressPhoto.delete({
      where: { id: photoId },
    });

    return NextResponse.json({
      success: true,
      data: {
        message: "Photo deleted successfully",
      },
    });
  } catch (error) {
    console.error("Delete photo error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to delete photo",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
