/**
 * Code Empire - API client
 *
 * JSON requests against the panel server.
 */

export async function api<T = unknown>(
  path: string,
  method = "GET",
  body?: object,
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) throw new Error(String(response.status));
  return response.json() as Promise<T>;
}

export async function upload(file: File): Promise<string> {
  const response = await fetch("/api/images", { method: "POST", body: file });

  if (!response.ok) throw new Error(String(response.status));
  return (await response.json()).url;
}
