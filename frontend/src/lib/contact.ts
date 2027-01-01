const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000';

export type ContactMessage = {
  email: string;
  message: string;
  /** A hidden field. People leave it empty, but spam bots fill it in. */
  website: string;
};

const defaultError = 'Your message could not be sent. Please try again later.';

/** Send a message to the Python backend. Returns an error text, or null when it worked. */
export async function sendContactMessage(message: ContactMessage) {
  try {
    const response = await fetch(`${apiUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });

    if (response.ok) return null;
    if (response.status === 422) return 'Please check your email address and message.';
    if (response.status === 429) return 'Too many messages. Please try again in an hour.';
    return defaultError;
  } catch {
    return defaultError;
  }
}
