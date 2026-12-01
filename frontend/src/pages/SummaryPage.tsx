import { useState } from 'react'
import { getTaskSummary } from '../services/summary'
import type { TaskSummary } from '../services/summary'
import type { Task } from '../types/task'

type SummaryState =
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'success'; data: TaskSummary; source: Task[] }

export function SummaryPage({ tasks }: { tasks: Task[] }) {
    const [state, setState] = useState<SummaryState>({ status: 'idle' })

    async function calculate() {
        if (state.status === 'loading') return
        setState({ status: 'loading' })
        try {
            const data = await getTaskSummary(tasks)
            setState({ status: 'success', data, source: tasks })
        } catch (e: unknown) {
            setState({
                status: 'error',
                message: e instanceof Error ? e.message : 'Не удалось получить сводку.',
            })
        }
    }

    const stale = state.status === 'success' && state.source !== tasks

    return (
        <section>
            <h1>Сводка</h1>
            <p>Расчёт выполняет отдельный сервер по текущему списку задач ({tasks.length}).</p>

            <button
                type="button"
                className="btn btn-primary"
                disabled={state.status === 'loading'}
                onClick={calculate}
            >
                {state.status === 'loading' ? 'Считаем…' : 'Рассчитать'}
            </button>

            {state.status === 'idle' && <p>Сводка ещё не рассчитывалась.</p>}
            {state.status === 'loading' && <p role="status">Запрос к API…</p>}
            {state.status === 'error' && <p role="alert">{state.message}</p>}
            {state.status === 'success' && (
                <>
                    {stale && (
                        <p role="status">Данные изменились, пересчитайте сводку.</p>
                    )}
                    <dl className="task-details-meta" style={{ opacity: stale ? 0.5 : 1 }}>
                        <dt>Активные</dt><dd>{state.data.active}</dd>
                        <dt>Выполненные</dt><dd>{state.data.completed}</dd>
                        <dt>Просроченные</dt><dd>{state.data.overdue}</dd>
                    </dl>
                </>
            )}
        </section>
    )
}