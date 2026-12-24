import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const field = (value: unknown) =>
    typeof value === "string" ? value.trim() : "";
  const name = field(body?.name),
    email = field(body?.email),
    message = field(body?.message);
  if (
    !name ||
    name.length > 100 ||
    !message ||
    message.length > 3000 ||
    email.length > 254 ||
    !/^\S+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return NextResponse.json(
      { success: false, error: "Check your name, email and message." },
      { status: 400 },
    );
  }
  try {
    await prisma.message.create({ data: { name, email, message } });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    // A serverless instance's public directory is neither private nor durable.
    return NextResponse.json(
      {
        success: false,
        error:
          "I couldn’t receive your message. Please try again or email me directly.",
      },
      { status: 503 },
    );
  }
}
