export type JobContext = {
    jobId: string;
    attempt: number;
};

export type JobHandler<TPayload = unknown> = (
    payload: TPayload,
    context: JobContext,
) => Promise<void>;

export type JobDefinition<TPayload = unknown> = {
    name: string;
    handler: JobHandler<TPayload>;
    maxAttempts?: number;
};
