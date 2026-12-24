// Exception yang boleh dilihat pengguna. Route mengubahnya menjadi jawaban error sesuai Docs/API.md.
import type { ErrorCode } from "@buywaee/contracts";

export class AppError extends Error {
    constructor(
        readonly code: ErrorCode,
        message: string,
        readonly details?: Record<string, unknown>, // data tambahan sesuai kodenya, mis. saran budget
    ) {
        super(message);
        this.name = "AppError";
    }
}
