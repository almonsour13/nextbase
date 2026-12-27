import type { JobContext, JobDefinition } from "./types";

type RegisteredJob = {
    name: string;
    maxAttempts?: number;
    handler: (payload: unknown, context: JobContext) => Promise<void>;
};

const handlers = new Map<string, RegisteredJob>();

export function registerJob<TPayload>(definition: JobDefinition<TPayload>) {
    if (handlers.has(definition.name)) {
        throw new Error(
            `A job handler is already registered for "${definition.name}".`,
        );
    }

    handlers.set(definition.name, {
        name: definition.name,
        maxAttempts: definition.maxAttempts,
        handler: (payload, context) =>
            definition.handler(payload as TPayload, context),
    });
}

export function getJobHandler(name: string) {
    return handlers.get(name);
}

export function listRegisteredJobs() {
    return [...handlers.keys()].sort();
}
