export interface SendEmailPayload {
  name: string;
  email: string;
  message: string;
}

export interface SendEmailResponse {
  ok: boolean;
  sent: boolean;
  message: string;
}

/**
 * Strictly verifies backend delivery via POST /api/contact.
 * Never simulates a "sent" state when the request fails or Resend is unconfigured.
 */
export async function sendContactEmail(
  payload: SendEmailPayload
): Promise<SendEmailResponse> {
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      sent?: boolean;
      error?: string;
      message?: string;
    };

    if (!res.ok || data.sent !== true) {
      return {
        ok: false,
        sent: false,
        message:
          data.error ||
          data.message ||
          `Message could not be sent (status ${res.status}). Check RESEND_API_KEY and backend configuration.`,
      };
    }

    return {
      ok: true,
      sent: true,
      message: data.message || "Your message has been delivered to our inbox.",
    };
  } catch (err: unknown) {
    const reason =
      err instanceof Error ? err.message : "Network error while reaching backend.";
    return {
      ok: false,
      sent: false,
      message: `Sending failed: ${reason}`,
    };
  }
}