import { apiFetch } from './api';

// Clamp a step's estimate to the backend's allowed focus-session range (5–15).
export function clampDuration(minutes) {
  const n = Math.round(Number(minutes) || 10);
  return Math.min(15, Math.max(5, n));
}

// Returns the active focus session, or null.
export async function getActiveSession() {
  const payload = await apiFetch('/focus-sessions/active');
  return payload.data ?? null;
}

// Start a focus session for a task's micro-step.
export async function startSession({ taskId, microStepId, durationMinutes }) {
  const payload = await apiFetch('/focus-sessions', {
    method: 'POST',
    body: { taskId, microStepId, durationMinutes: clampDuration(durationMinutes) },
  });
  return payload.data;
}

// Complete a session; optionally mark its micro-step done (default true here).
export async function completeSession(id, completeMicroStep = true) {
  const payload = await apiFetch(`/focus-sessions/${id}/complete`, {
    method: 'PATCH',
    body: { completeMicroStep },
  });
  return payload.data;
}

// Cancel an active session (leaves the micro-step untouched).
export async function cancelSession(id) {
  const payload = await apiFetch(`/focus-sessions/${id}/cancel`, { method: 'PATCH' });
  return payload.data;
}
