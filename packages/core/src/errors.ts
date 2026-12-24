// Exception yang boleh dilihat pengguna. Route mengubahnya menjadi jawaban error sesuai Docs/API.md.
import type { ErrorCode } from "@buywaee/contracts";

export class AppError extends Error {
    constructor(
        readonly code: ErrorCode,
        message: string,
    ) {
        super(message);
        this.name = "AppError";
    }
}
