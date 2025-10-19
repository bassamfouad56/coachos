/**
 * Sign Up API Route
 * Creates a new user account with email/password
 */

import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcrypt";
import { db } from "@/lib/db";
import { signUpSchema } from "@/lib/validations";
import { ZodError } from "zod";

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const { name, email, password } = signUpSchema.parse(body);

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "A user with this email already exists",
            code: "USER_EXISTS",
          },
        },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Create user (role defaults to COACH)
    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "COACH", // Default role
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          user,
          message: "Account created successfully",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);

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
          message: "An error occurred during signup",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }
}
