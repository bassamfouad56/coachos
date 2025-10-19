/**
 * Check Subdomain Availability API
 * Validates if a subdomain is available for use
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { RESERVED_SUBDOMAINS } from "@/lib/constants";
import { isValidSubdomain } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const subdomain = searchParams.get("subdomain");

    if (!subdomain) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "Subdomain is required" },
        },
        { status: 400 }
      );
    }

    // Validate subdomain format
    if (!isValidSubdomain(subdomain)) {
      return NextResponse.json(
        {
          success: false,
          available: false,
          error: {
            message:
              "Invalid subdomain format. Must be 3-63 characters, lowercase letters, numbers, and hyphens only.",
          },
        },
        { status: 200 }
      );
    }

    // Check if subdomain is reserved
    if (RESERVED_SUBDOMAINS.includes(subdomain)) {
      return NextResponse.json(
        {
          success: true,
          available: false,
          error: { message: "This subdomain is reserved" },
        },
        { status: 200 }
      );
    }

    // Check if subdomain is already taken
    const existingCoach = await db.coach.findUnique({
      where: { subdomain },
      select: { id: true },
    });

    return NextResponse.json(
      {
        success: true,
        available: !existingCoach,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Subdomain check error:", error);

    return NextResponse.json(
      {
        success: false,
        error: { message: "An error occurred checking subdomain availability" },
      },
      { status: 500 }
    );
  }
}
