/**
 * Clients API Route
 * Handles listing and creating clients for a coach
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Validation schema for creating a client
const createClientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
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
 * GET /api/clients
 * List all clients for the authenticated coach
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

    // Get query parameters for filtering and pagination
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "all";
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    // Build where clause
    const where: any = {
      coachId: coach.id,
    };

    if (status !== "all") {
      where.status = status.toUpperCase();
    }

    if (search) {
      where.client = {
        user: {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        },
      };
    }

    // Fetch clients with pagination
    const [clients, totalCount] = await Promise.all([
      db.coachClient.findMany({
        where,
        skip: offset,
        take: limit,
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
      }),
      db.coachClient.count({ where }),
    ]);

    // Format response
    const formattedClients = clients.map((coachClient) => ({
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
    }));

    return NextResponse.json({
      success: true,
      data: {
        clients: formattedClients,
        pagination: {
          total: totalCount,
          limit,
          offset,
          hasMore: offset + limit < totalCount,
        },
      },
    });
  } catch (error) {
    console.error("Get clients error:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to fetch clients",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/clients
 * Create a new client for the authenticated coach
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
      select: { id: true, subscription: true },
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

    // Check subscription limits (FREE tier has 5 client limit)
    if (coach.subscription === "FREE") {
      const clientCount = await db.coachClient.count({
        where: { coachId: coach.id },
      });

      if (clientCount >= 5) {
        return NextResponse.json(
          {
            success: false,
            error: {
              message:
                "Client limit reached. Upgrade to Pro to add unlimited clients.",
              code: "LIMIT_REACHED",
            },
          },
          { status: 403 }
        );
      }
    }

    // Parse and validate request body
    const body = await request.json();
    const data = createClientSchema.parse(body);

    // Check if user already exists
    let user = await db.user.findUnique({
      where: { email: data.email },
    });

    let client;

    // If user doesn't exist, create both user and client
    if (!user) {
      const result = await db.user.create({
        data: {
          email: data.email,
          name: data.name,
          role: "CLIENT",
          client: {
            create: {},
          },
        },
        include: {
          client: true,
        },
      });

      user = result;
      client = result.client;
    } else {
      // User exists, check if they have a client profile
      client = await db.client.findUnique({
        where: { userId: user.id },
      });

      // Create client profile if it doesn't exist
      if (!client) {
        client = await db.client.create({
          data: { userId: user.id },
        });
      }
    }

    if (!client) {
      throw new Error("Failed to create or find client profile");
    }

    // Check if relationship already exists
    const existingRelationship = await db.coachClient.findUnique({
      where: {
        coachId_clientId: {
          coachId: coach.id,
          clientId: client.id,
        },
      },
    });

    if (existingRelationship) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "This client is already in your roster",
            code: "RELATIONSHIP_EXISTS",
          },
        },
        { status: 409 }
      );
    }

    // Create coach-client relationship
    const coachClient = await db.coachClient.create({
      data: {
        coachId: coach.id,
        clientId: client.id,
        demographics: data.demographics || undefined,
        goals: data.goals || undefined,
        status: "ACTIVE",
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
          client: {
            id: coachClient.client.id,
            name: coachClient.client.user.name,
            email: coachClient.client.user.email,
            image: coachClient.client.user.image,
            status: coachClient.status,
            demographics: coachClient.demographics,
            goals: coachClient.goals,
            joinedAt: coachClient.createdAt,
          },
          message: "Client added successfully",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create client error:", error);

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
          message: "Failed to create client",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
