/**
 * Client Metrics API Route
 * Handles tracking body measurements and metrics
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Validation schema for creating a metric record
const createMetricSchema = z.object({
  clientId: z.string().min(1, "Client ID is required"),
  weight: z.number().positive().optional(),
  bodyFat: z.number().min(0).max(100).optional(),
  muscleMass: z.number().positive().optional(),
  visceralFat: z.number().min(0).optional(),
  bmr: z.number().positive().optional(),
  bmi: z.number().positive().optional(),
  chest: z.number().positive().optional(),
  waist: z.number().positive().optional(),
  hips: z.number().positive().optional(),
  thighs: z.number().positive().optional(),
  arms: z.number().positive().optional(),
  recordedAt: z.string().datetime().optional(),
  notes: z.string().optional(),
});

/**
 * GET /api/metrics
 * List metrics for a client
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

    if (startDate || endDate) {
      where.recordedAt = {};
      if (startDate) {
        where.recordedAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.recordedAt.lte = new Date(endDate);
      }
    }

    // Fetch metrics
    const metrics = await db.clientMetric.findMany({
      where,
      take: limit,
      orderBy: { recordedAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: { metrics },
    });
  } catch (error) {
    console.error("Get metrics error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to fetch metrics",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/metrics
 * Create a new metric record for a client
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
    const data = createMetricSchema.parse(body);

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

    // Create metric record
    const metric = await db.clientMetric.create({
      data: {
        clientId: data.clientId,
        weight: data.weight,
        bodyFat: data.bodyFat,
        muscleMass: data.muscleMass,
        visceralFat: data.visceralFat,
        bmr: data.bmr,
        bmi: data.bmi,
        measurements: {
          chest: data.chest,
          waist: data.waist,
          hips: data.hips,
          thighs: data.thighs,
          arms: data.arms,
        },
        recordedAt: data.recordedAt ? new Date(data.recordedAt) : new Date(),
        notes: data.notes,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          metric,
          message: "Metric recorded successfully",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create metric error:", error);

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
          message: "Failed to create metric",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
