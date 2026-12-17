"use client";

import { useState } from "react";

// Write back to the customer directly. The email goes out from the same
// address as other ticket emails and is logged in the ticket's conversation.
export default function CustomerReplyBox({
  requestId,
  ticketNumber,
  customerEmail,
  onSent,
}: {
  requestId: string;
  ticketNumber: string;
  customerEmail: string;
  onSent: () => void;
}) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const send = async () => {
    if (!body.trim()) return;
    if (!window.confirm(`Email this reply to ${customerEmail}?`)) return;
    setSending(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/requests/${requestId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to send reply");
      setBody("");
      setSubject("");
      setNotice("Sent and logged on the ticket.");
      onSent();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send reply");
    } finally {
      setSending(false);
    }
  };

  const inputClass =
    "w-full px-3 py-2 border border-gray-200 rounded-lg text-text-dark focus:outline-none focus:ring-2 focus:ring-primary";

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-lg font-semibold text-text-dark mb-1">Reply to Customer</h2>
      <p className="text-sm text-text-body mb-4">To {customerEmail}</p>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      {notice && <p className="mb-4 text-sm text-green-700">{notice}</p>}

      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium text-text-body">Subject</label>
          <input
            className={`${inputClass} mt-1`}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={`Your repair request ${ticketNumber}`}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-text-body">Message</label>
          <textarea
            className={`${inputClass} mt-1 text-sm`}
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your reply..."
          />
        </div>
        <button
          onClick={send}
          disabled={sending || !body.trim()}
          className="w-full bg-primary hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-50"
        >
          {sending ? "Sending..." : "Send reply"}
        </button>
      </div>
    </div>
  );
}
