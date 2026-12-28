// Pembungkus route yang butuh login: userId hanya berasal dari sesi, dan error ikut ditangani.
import { AppError } from "@buywaee/core";
import { withErrors } from "@/lib/api-route";
import { auth } from "@/lib/auth";

export const withSession = <Context extends unknown[]>(
  handler: (request: Request, userId: string, ...context: Context) => Promise<Response>,
) =>
  withErrors(async (request: Request, ...context: Context) => {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new AppError("UNAUTHORIZED", "Masuk dulu");
    return handler(request, session.user.id, ...context);
  });
