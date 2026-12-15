import { useState } from 'react'
import type { FormEvent } from 'react'
import { emptyTaskFilters } from '../services/tasks'
import type { TaskFilters } from '../services/tasks'
import { statusLabels } from './TaskCard'
import type { Tag } from '../types/tag'

type Props = {
    value: TaskFilters
    tags: Tag[]
    pending: boolean
    onApply: (filters: TaskFilters) => void
}

export function TaskFiltersForm({ value, tags, pending, onApply }: Props) {
    const [draft, setDraft] = useState<TaskFilters>(value)

    function submit(event: FormEvent) {
        event.preventDefault()
        onApply({ ...draft, query: draft.query.trim() })
    }

    function reset() {
        setDraft(emptyTaskFilters)
        onApply(emptyTaskFilters)
    }

    return (
        <form className="filter-bar" onSubmit={submit}>
            <div className="filter-field">
                <label htmlFor="filter-query">Поиск по названию</label>
                <input
                    id="filter-query"
                    value={draft.query}
                    maxLength={100}
                    placeholder="Введите название…"
                    onChange={(e) => setDraft({ ...draft, query: e.target.value })}
                />
            </div>

            <div className="filter-field">
                <label htmlFor="filter-status">Статус</label>
                <select
                    id="filter-status"
                    value={draft.status}
                    onChange={(e) => {
                        const v = e.target.value
                        if (v === 'all' || v === 'todo' || v === 'in_progress' || v === 'done') {
                            setDraft({ ...draft, status: v })
                        }
                    }}
                >
                    <option value="all">Все</option>
                    <option value="todo">{statusLabels.todo}</option>
                    <option value="in_progress">{statusLabels.in_progress}</option>
                    <option value="done">{statusLabels.done}</option>
                </select>
            </div>

            <div className="filter-field">
                <label htmlFor="filter-tag">Тег</label>
                <select
                    id="filter-tag"
                    value={draft.tagId}
                    onChange={(e) => setDraft({ ...draft, tagId: e.target.value })}
                >
                    <option value="all">Все</option>
                    {tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
            </div>

            <div className="filter-actions">
                <button type="submit" className="btn btn-primary" disabled={pending}>
                    Применить
                </button>
                <button type="button" className="btn" disabled={pending} onClick={reset}>
                    Сбросить
                </button>
            </div>

            {pending && <p className="filter-note" role="status">Загрузка…</p>}
        </form>
    )
}