import { Link } from 'react-router'
import { TaskCard } from '../components/TaskCard'
import { TaskFiltersForm } from '../components/TaskFiltersForm'
import { emptyTaskFilters } from '../services/tasks'
import type { TaskFilters } from '../services/tasks'
import { useTags } from '../hooks/useTags'
import type { Task } from '../types/task'

type TasksPageProps = {
    tasks: Task[]
    filters: TaskFilters
    loading: boolean
    error: string
    onApplyFilters: (filters: TaskFilters) => void
    onRetry: () => void
}

export function TasksPage({
                              tasks, filters, loading, error, onApplyFilters, onRetry,
                          }: TasksPageProps) {
    const { load } = useTags()
    const tags = load.status === 'success' ? load.data : []

    const hasFilters =
        filters.query !== '' ||
        filters.status !== 'all' ||
        filters.tagId !== 'all'

    let content
    if (error) {
        content = (
            <div className="state state-error" role="alert">
                <p>{error}</p>
                <button type="button" className="btn" onClick={onRetry}>
                    Повторить
                </button>
            </div>
        )
    } else if (loading && tasks.length === 0) {
        content = <div className="state" role="status">Загрузка…</div>
    } else if (tasks.length === 0 && !hasFilters) {
        content = (
            <div className="empty-state">
                <p>Задач пока нет.</p>
                <Link to="/tasks/new" className="btn btn-primary">Создать первую</Link>
            </div>
        )
    } else if (tasks.length === 0 && hasFilters) {
        content = (
            <div className="empty-state">
                <p>Совпадений нет.</p>
                <button
                    type="button"
                    className="btn"
                    onClick={() => onApplyFilters(emptyTaskFilters)}
                >
                    Сбросить фильтры
                </button>
            </div>
        )
    } else {
        content = (
            <div className="task-list" style={{ opacity: loading ? 0.6 : 1 }}>
                {tasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                ))}
            </div>
        )
    }

    return (
        <section>
            <div className="page-header">
                <h1>Мои задачи</h1>
                <Link to="/tasks/new" className="btn btn-primary">+ Добавить задачу</Link>
            </div>

            <TaskFiltersForm
                key={JSON.stringify(filters)}
                value={filters}
                tags={tags}
                pending={loading}
                onApply={onApplyFilters}
            />

            {content}
        </section>
    )
}