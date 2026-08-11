import logger from "../utils/logger";

export const RESPONSE_TIMEOUT_MS = 15_000;
export const MAX_RETRIES = 3;
export const BASE_RETRY_DELAY_MS = 500;
export const MAX_RETRY_DELAY_MS = 5000;

/**
 * Calculate exponential backoff delay with jitter.
 * Formula: min(BASE_DELAY * 2^(attempt-1) + random_jitter, MAX_DELAY)
 */
function calculateBackoffDelay(attempt: number): number {
    const exponentialDelay = BASE_RETRY_DELAY_MS * Math.pow(2, attempt - 1);
    const jitter = Math.random() * BASE_RETRY_DELAY_MS; // Add jitter to prevent thundering herd
    return Math.min(exponentialDelay + jitter, MAX_RETRY_DELAY_MS);
}

export async function fetchWithTimeout(
    input: RequestInfo | URL,
    init?: RequestInit,
    timeoutMs: number = RESPONSE_TIMEOUT_MS
): Promise<Response> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
        return await fetch(input, { ...init, signal: controller.signal });
    } catch (err) {
        if ((err as Error).name === "AbortError") {
            throw new Error(`Supabase request timed out after ${timeoutMs}ms`);
        }
        throw err;
    } finally {
        clearTimeout(timeout);
    }
}

export async function fetchWithRetry(
    input: RequestInfo | URL,
    init?: RequestInit,
    retries = MAX_RETRIES,
    timeoutMs: number = RESPONSE_TIMEOUT_MS
): Promise<Response> {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await fetchWithTimeout(input, init, timeoutMs);
        } catch (err) {
            const isLast = attempt === retries;
            const msg = err instanceof Error ? err.message : String(err);
            if (isLast) {
                logger.error(`Supabase fetch failed after ${retries} attempts: ${msg}`);
                throw err;
            }
            const delay = calculateBackoffDelay(attempt);
            logger.warn(
                `Supabase fetch attempt ${attempt}/${retries} failed: ${msg}. Retrying in ${Math.round(delay)}ms...`
            );
            await new Promise((r) => setTimeout(r, delay));
        }
    }
    throw new Error("Unexpected retry loop exit");
}
