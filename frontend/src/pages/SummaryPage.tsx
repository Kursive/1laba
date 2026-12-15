import { useState } from 'react'
import type { FormEvent } from 'react'
import { getTaskSummary } from '../services/summary'
import type { TaskSummary } from '../services/summary'

type State =
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'success'; data: TaskSummary }

export function SummaryPage({ accessToken }: { accessToken: string | null }) {
    const [from, setFrom] = useState('2026-01-01')
    const [to, setTo] = useState('2027-12-31')
    const [state, setState] = useState<State>({ status: 'idle' })

    async function calculate(event: FormEvent) {
        event.preventDefault()
        if (state.status === 'loading') return
        if (!accessToken) {
            setState({ status: 'error', message: 'Сессия истекла. Войдите снова.' })
            return
        }
        if (from > to) {
            setState({ status: 'error', message: 'Начало периода позже конца.' })
            return
        }
        setState({ status: 'loading' })
        try {
            const data = await getTaskSummary(from, to, accessToken)
            setState({ status: 'success', data })
        } catch (e: unknown) {
            setState({
                status: 'error',
                message: e instanceof Error ? e.message : 'Не удалось получить сводку.',
            })
        }
    }

    return (
        <section>
            <div className="page-header">
                <h1>Сводка</h1>
            </div>
            <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
                Сервер сам читает ваши задачи из базы за период (по сроку).
            </p>

            <form className="filter-bar summary-form" onSubmit={calculate}>
                <div className="filter-field">
                    <label htmlFor="sum-from">С</label>
                    <input id="sum-from" type="date" value={from}
                           onChange={(e) => setFrom(e.target.value)} />
                </div>
                <div className="filter-field">
                    <label htmlFor="sum-to">По</label>
                    <input id="sum-to" type="date" value={to}
                           onChange={(e) => setTo(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary"
                        disabled={state.status === 'loading'}>
                    {state.status === 'loading' ? 'Считаем…' : 'Рассчитать'}
                </button>
            </form>

            {state.status === 'idle' && (
                <div className="empty-state">Сводка ещё не рассчитывалась.</div>
            )}
            {state.status === 'loading' && (
                <div className="state" role="status">Запрос к API…</div>
            )}
            {state.status === 'error' && (
                <div className="state state-error" role="alert">{state.message}</div>
            )}
            {state.status === 'success' && (
                <div className="stats">
                    <div className="stat stat-active">
                        <div className="stat-value">{state.data.active}</div>
                        <div className="stat-label">Активные</div>
                    </div>
                    <div className="stat stat-done">
                        <div className="stat-value">{state.data.completed}</div>
                        <div className="stat-label">Выполненные</div>
                    </div>
                    <div className="stat stat-overdue">
                        <div className="stat-value">{state.data.overdue}</div>
                        <div className="stat-label">Просроченные</div>
                    </div>
                </div>
            )}
        </section>
    )
}