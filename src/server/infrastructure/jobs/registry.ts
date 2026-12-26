import type { JobDefinition } from "./types";

const handlers = new Map<string, JobDefinition<never>>();

export function registerJob<TPayload>(definition: JobDefinition<TPayload>) {
  if (handlers.has(definition.name)) {
    throw new Error(`A job handler is already registered for "${definition.name}".`);
  }
  handlers.set(definition.name, definition as JobDefinition<never>);
}

export function getJobHandler(name: string) {
  return handlers.get(name);
}

export function listRegisteredJobs() {
  return [...handlers.keys()].sort();
}
