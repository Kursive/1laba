import type { Task } from '../types/task'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export type TaskSummary = {
    active: number
    completed: number
    overdue: number
}

export async function getTaskSummary(items: Task[]): Promise<TaskSummary> {
    let response: Response
    try {
        response = await fetch(`${apiBaseUrl}/api/summary/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                items: items.map(({ status, dueDate }) => ({ status, dueDate })),
            }),
        })
    } catch {
        throw new Error('API сводки недоступен. Работа с задачами через Supabase продолжает работать.')
    }

    const payload = await response.json().catch(() => null)
    if (!response.ok) {
        throw new Error(payload?.error?.message ?? `Ошибка API: ${response.status}`)
    }
    return payload.data as TaskSummary
}