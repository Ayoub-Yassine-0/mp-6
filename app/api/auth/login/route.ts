import { getAuthorizeUrl } from "@/lib/github";

export async function GET() {
  const url = getAuthorizeUrl();

  return Response.redirect(url);
}
