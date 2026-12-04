export interface ContactPayload {
  name: string;
  email: string;
  message: string;
}

export class ContactError extends Error {}

/**
 * Integration point. Defaults to the bundled Next.js route (app/api/contact/route.ts).
 * To use a hosted form service instead (Formspree, Web3Forms, ...), set
 * NEXT_PUBLIC_CONTACT_ENDPOINT to its URL. It must accept a JSON POST with { name, email, message }.
 */
const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || "/api/contact";

export async function submitContact(payload: ContactPayload, signal?: AbortSignal): Promise<void> {
  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
  } catch {
    throw new ContactError("Couldn't reach the server. Check your connection and try again.");
  }
  if (res.ok) return;

  let serverMessage: string | undefined;
  try {
    const data = await res.json();
    serverMessage = typeof data?.error === "string" ? data.error : undefined;
  } catch {
    /* non-JSON error body */
  }
  if (res.status === 404) {
    serverMessage ??= "The contact endpoint wasn't found, so your message was not sent.";
  }
  throw new ContactError(serverMessage ?? "Something went wrong and your message was not sent. Please try again.");
}