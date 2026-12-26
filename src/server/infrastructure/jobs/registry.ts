import type { JobDefinition } from "./types";

const handlers = new Map<string, JobDefinition<unknown>>();

export function registerJob<TPayload>(definition: JobDefinition<TPayload>) {
  if (handlers.has(definition.name)) {
    throw new Error(`A job handler is already registered for "${definition.name}".`);
  }
  handlers.set(definition.name, definition as JobDefinition<unknown>);
}

export function getJobHandler(name: string) {
  return handlers.get(name);
}

export function listRegisteredJobs() {
  return [...handlers.keys()].sort();
}
