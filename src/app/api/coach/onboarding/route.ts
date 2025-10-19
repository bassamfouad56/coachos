/**
 * Coach Onboarding API
 * Creates a coach profile after user signs up
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { coachOnboardingSchema } from "@/lib/validations";
import { RESERVED_SUBDOMAINS } from "@/lib/constants";
import { isValidSubdomain } from "@/lib/utils";
import { ZodError } from "zod";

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

    // Check if coach profile already exists
    const existingCoach = await db.coach.findUnique({
      where: { userId: session.user.id },
    });

    if (existingCoach) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Coach profile already exists",
            code: "ALREADY_EXISTS",
          },
        },
        { status: 409 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const data = coachOnboardingSchema.parse(body);

    // Validate subdomain
    if (!isValidSubdomain(data.subdomain)) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "Invalid subdomain format", code: "INVALID_SUBDOMAIN" },
        },
        { status: 400 }
      );
    }

    // Check if subdomain is reserved
    if (RESERVED_SUBDOMAINS.includes(data.subdomain)) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "Subdomain is reserved", code: "SUBDOMAIN_RESERVED" },
        },
        { status: 400 }
      );
    }

    // Check if subdomain is already taken
    const subdomainTaken = await db.coach.findUnique({
      where: { subdomain: data.subdomain },
    });

    if (subdomainTaken) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "Subdomain is already taken", code: "SUBDOMAIN_TAKEN" },
        },
        { status: 409 }
      );
    }

    // Create coach profile
    const coach = await db.coach.create({
      data: {
        userId: session.user.id,
        subdomain: data.subdomain,
        bio: data.bio,
        specialties: data.specialties,
        credentials: data.credentials || [],
        phone: data.phone,
        location: data.location,
        brandColors: data.brandColors,
        logo: data.logo,
        coverImage: data.coverImage,
        onboardingComplete: true,
      },
      select: {
        id: true,
        subdomain: true,
        specialties: true,
        createdAt: true,
      },
    });

    // Update user name if provided and different
    if (data.name && data.name !== session.user.name) {
      await db.user.update({
        where: { id: session.user.id },
        data: { name: data.name },
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          coach,
          message: "Coach profile created successfully",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Onboarding error:", error);

    if (error instanceof ZodError) {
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
          message: "An error occurred during onboarding",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
