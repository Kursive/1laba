import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import { calculateTaskSummary } from './summary.js'
import { HttpError, parseSummaryBody } from './validation.js'

const app = express()
const port = Number(process.env.PORT ?? 3000)
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

app.use(cors({
    origin: frontendOrigin,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
}))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
    response.status(200).json({ status: 'ok' })
})

app.post('/api/summary/:kind', (request, response) => {
    if (request.params.kind !== 'tasks') {
        throw new HttpError(404, 'NOT_FOUND', 'Вид сводки не найден')
    }
    const items = parseSummaryBody(request.body)
    const today = new Date().toISOString().slice(0, 10)
    response.status(200).json({ data: calculateTaskSummary(items, today) })
})

// 404 после известных маршрутов, до обработчика ошибок
app.use((_request, response) => {
    response.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Маршрут не найден' },
    })
})

// Обработчик ошибок: четыре аргумента
app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof HttpError) {
        response.status(error.status).json({
            error: { code: error.code, message: error.message },
        })
        return
    }
    // Ошибка разбора JSON или слишком большое тело из express.json
    const e = error as { type?: string; status?: number }
    if (e?.type === 'entity.parse.failed') {
        response.status(400).json({
            error: { code: 'VALIDATION_ERROR', message: 'Некорректный JSON' },
        })
        return
    }
    if (e?.type === 'entity.too.large') {
        response.status(400).json({
            error: { code: 'VALIDATION_ERROR', message: 'Тело запроса слишком большое' },
        })
        return
    }
    console.error(error)
    response.status(500).json({
        error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
    })
})

app.listen(port, () => console.log(`API: http://localhost:${port}`))