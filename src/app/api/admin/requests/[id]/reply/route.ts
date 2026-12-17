import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sendCustomerMessage, TicketMessageError } from "@/lib/ticketMessages";

// Send a hand-written reply to the customer and log it on the ticket.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  try {
    const { subject, body } = await request.json().catch(() => ({}));
    if (typeof body !== "string") {
      return NextResponse.json({ error: "Message is empty" }, { status: 400 });
    }
    const message = await sendCustomerMessage(id, body, typeof subject === "string" ? subject : undefined);
    return NextResponse.json({ message });
  } catch (error) {
    if (error instanceof TicketMessageError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[reply] Error:", error);
    return NextResponse.json({ error: "Failed to send reply" }, { status: 500 });
  }
}
