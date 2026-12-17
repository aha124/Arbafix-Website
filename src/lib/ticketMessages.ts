import { prisma } from "@/lib/db";
import { sendTicketMessageEmail } from "@/lib/email";

export class TicketMessageError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

// Keep the ticket number in the subject so customer replies match back to the ticket.
export function ticketSubject(ticketNumber: string, subject?: unknown): string {
  const s = (typeof subject === "string" && subject.trim()) || `Your repair request ${ticketNumber}`;
  return s.toUpperCase().includes(ticketNumber.toUpperCase()) ? s : `${s} (${ticketNumber})`;
}

// Email the customer a plain message and log it on the ticket's conversation.
// The message is only logged if the email was accepted by Resend.
export async function sendCustomerMessage(requestId: string, body: string, subject?: string) {
  const text = body.trim();
  if (!text) throw new TicketMessageError("Message is empty", 400);

  const ticket = await prisma.repairRequest.findUnique({
    where: { id: requestId },
    select: { ticketNumber: true, customerEmail: true },
  });
  if (!ticket) throw new TicketMessageError("Repair request not found", 404);

  const result = await sendTicketMessageEmail({
    customerEmail: ticket.customerEmail,
    subject: ticketSubject(ticket.ticketNumber, subject),
    body: text,
  });
  if (!result.success) throw new TicketMessageError("Email failed to send", 502);

  return prisma.ticketMessage.create({
    data: { requestId, direction: "OUTBOUND", body: text },
  });
}
