import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import { frontendOrigin, host, port } from './config.js'
import { requireUser } from './auth.js'
import { createUserClient } from './supabase.js'
import { mapSupabaseError } from './errors.js'
import { calculateTaskSummary } from './summary.js'
import type { SummaryTask } from './summary.js'
import { HttpError, parseCreateTask, parseDateRange } from './validation.js'

const app = express()

app.use(cors({
    origin: frontendOrigin,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
})) //10
app.use(express.json({ limit: '100kb' }))

const taskColumns = `
    id, owner_id, tag_id, title, description,
    status, due_date, priority, created_at,
    tags(id, name)
`

app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' })
})

app.post('/api/tasks', requireUser, async (req, res, next) => {
    try {
        const input = parseCreateTask(req.body)
        const { token, userId } = res.locals.auth as { token: string; userId: string }
        const supabase = createUserClient(token)

        const { data, error } = await supabase
            .from('tasks')
            .insert({
                owner_id: userId,
                tag_id: input.tagId,
                title: input.title,
                description: input.description,
                status: input.status,
                due_date: input.dueDate,
                priority: input.priority,
            })
            .select(taskColumns)
            .single()

        if (error) throw mapSupabaseError(error)
        res.status(201).json({ data })
    } catch (e) {
        next(e)
    }
})

async function loadAllTasksForSummary(
    supabase: ReturnType<typeof createUserClient>,
    range: { from: string; to: string },
): Promise<SummaryTask[]> {
    const pageSize = 500
    const result: SummaryTask[] = []
    for (let start = 0; ; start += pageSize) {
        const { data, error } = await supabase
            .from('tasks')
            .select('status, due_date')
            .gte('due_date', range.from)
            .lte('due_date', range.to)
            .order('id')
            .range(start, start + pageSize - 1)
        if (error) throw mapSupabaseError(error)
        for (const row of data) {
            result.push({
                status: row.status as SummaryTask['status'],
                dueDate: row.due_date as string | null,
            })
        }
        if (data.length < pageSize) return result
    }
}

app.get('/api/summary', requireUser, async (req, res, next) => {
    try {
        const range = parseDateRange(req.query)
        const { token } = res.locals.auth as { token: string }
        const supabase = createUserClient(token)
        const items = await loadAllTasksForSummary(supabase, range)
        const data = calculateTaskSummary(items, range.today)
        res.status(200).json({ data })
    } catch (e) {
        next(e)
    }
})

app.use((_req, res) => {
    res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Маршрут не найден' },
    })
})

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof HttpError) {
        res.status(error.status).json({
            error: { code: error.code, message: error.message, fields: error.fields },
        })
        return
    }
    const e = error as { type?: string }
    if (e?.type === 'entity.parse.failed') {
        res.status(400).json({
            error: { code: 'VALIDATION_ERROR', message: 'Некорректный JSON' },
        })
        return
    }
    if (e?.type === 'entity.too.large') {
        res.status(413).json({
            error: { code: 'PAYLOAD_TOO_LARGE', message: 'Тело запроса слишком большое' },
        })
        return
    }
    console.error(error)
    res.status(500).json({
        error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
    })
})

app.listen(port,host, () => console.log(`API: http://localhost:${port}`))