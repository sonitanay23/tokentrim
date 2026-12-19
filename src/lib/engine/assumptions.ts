import type { TaskType } from "./types";

/**
 * Share of cached-prefix reads that miss the cache and pay the write price instead.
 * Busy workloads keep the cache warm, so most reads hit. 5% is a conservative guess.
 */
export const CACHE_MISS_RATE = 0.05;

/**
 * Share of requests that are "easy" enough to route to a cheaper model.
 * Based on typical traffic: greetings and simple FAQs in chat, short lookups in RAG.
 * Agentic and classification get 0: agent steps depend on each other, and a
 * classification job is better served by a full downgrade than by splitting.
 */
export const ROUTE_SHARE: Record<TaskType, number> = {
  chat: 0.3,
  rag: 0.25,
  summarisation: 0.2,
  codegen: 0.15,
  classification: 0,
  agentic: 0,
};

/** Meterline's committed-capacity discount: flat 20% off list price (given in the brief). */
export const COMMITTED_DISCOUNT = 0.2;

/** Below this monthly saving (USD) we tell the user honestly that they're already efficient. */
export const SMALL_SAVING_USD = 50;

/** Savings above this (USD/month) get the Meterline call offer. */
export const BIG_SAVING_USD = 1000;
