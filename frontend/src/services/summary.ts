import { apiFetch } from './api'

export type TaskSummary = {
    active: number
    completed: number
    overdue: number
}

export function getTaskSummary(
    from: string,
    to: string,
    accessToken: string,
): Promise<TaskSummary> {
    const params = new URLSearchParams({ from, to })
    return apiFetch<TaskSummary>(`/api/summary?${params}`, accessToken)
}