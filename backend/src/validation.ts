export class HttpError extends Error {
    constructor(
        public status: number,
        public code: string,
        message: string,
        public fields?: Record<string, string>,
    ) {
        super(message)
    }
}

export type CreateTaskInput = {
    tagId: string
    title: string
    description: string
    status: 'todo' | 'in_progress' | 'done'
    dueDate: string
    priority: 'low' | 'medium' | 'high'
}

const allowedKeys = ['tag', 'title', 'description', 'status', 'dueDate', 'priority']
const statuses = ['todo', 'in_progress', 'done']
const priorities = ['low', 'medium', 'high']

export function isRealDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
    const d = new Date(`${value}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value
}

export function parseCreateTask(value: unknown): CreateTaskInput {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
    }
    const body = value as Record<string, unknown>
    const fields: Record<string, string> = {}

    // owner_id, id и любые другие лишние поля не принимаются
    for (const key of Object.keys(body)) {
        if (!allowedKeys.includes(key)) fields[key] = 'Поле не принимается'
    }

    const tag = typeof body.tag === 'string' ? body.tag.trim() : ''
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const description =
        typeof body.description === 'string' ? body.description.trim() : ''
    const { status, priority, dueDate } = body

    if (!tag) fields.tag = 'Выберите тег'
    if (title.length < 3 || title.length > 100) {
        fields.title = 'Название от 3 до 100 символов'
    }
    if (description.length > 2000) fields.description = 'Слишком длинное описание'
    if (typeof status !== 'string' || !statuses.includes(status)) {
        fields.status = 'Недопустимый статус'
    }
    if (typeof priority !== 'string' || !priorities.includes(priority)) {
        fields.priority = 'Недопустимый приоритет'
    }
    if (typeof dueDate !== 'string' || !isRealDate(dueDate)) {
        fields.dueDate = 'Дата в формате YYYY-MM-DD'
    }
    if (status === 'done' && description === '') {
        fields.description = 'У завершённой задачи нужно описание'
    }

    if (Object.keys(fields).length > 0) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Проверьте поля', fields)
    }

    return {
        tagId: tag,
        title,
        description,
        status: status as CreateTaskInput['status'],
        dueDate: dueDate as string,
        priority: priority as CreateTaskInput['priority'],
    }
}

export function parseDateRange(query: Record<string, unknown>) {
    const { from, to } = query
    if (typeof from !== 'string' || typeof to !== 'string'
        || !isRealDate(from) || !isRealDate(to)) {
        throw new HttpError(400, 'VALIDATION_ERROR',
            'Параметры from и to в формате YYYY-MM-DD')
    }
    if (from > to) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'from не может быть позже to')
    }
    const days = (Date.parse(to) - Date.parse(from)) / 86_400_000
    if (days > 3660) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Период слишком большой')
    }
    return { from, to, today: new Date().toISOString().slice(0, 10) }
}