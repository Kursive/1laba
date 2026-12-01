import type { SummaryTask } from './summary.js'

export class HttpError extends Error {
    constructor(public status: number, public code: string, message: string) {
        super(message)
    }
}

const statuses = ['todo', 'in_progress', 'done']
const datePattern = /^\d{4}-\d{2}-\d{2}$/

function isSummaryTask(value: unknown): value is SummaryTask {
    if (!value || typeof value !== 'object') return false
    const { status, dueDate } = value as { status?: unknown; dueDate?: unknown }
    if (typeof status !== 'string' || !statuses.includes(status)) return false
    if (dueDate === null) return true
    return typeof dueDate === 'string' && datePattern.test(dueDate)
}

export function parseSummaryBody(value: unknown): SummaryTask[] {
    if (!value || typeof value !== 'object') {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
    }
    const items = (value as { items?: unknown }).items
    if (!Array.isArray(items) || items.length > 500) {
        throw new HttpError(400, 'VALIDATION_ERROR',
            'items должен быть массивом до 500 элементов')
    }
    if (!items.every(isSummaryTask)) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Проверьте поля элементов')
    }
    return items
}