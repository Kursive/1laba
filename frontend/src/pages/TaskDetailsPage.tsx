import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { priorityLabels, statusLabels } from '../components/TaskCard'
import { useTags } from '../hooks/useTags'
import type { Task } from '../types/task'

type TaskDetailsPageProps = {
    tasks: Task[]
    onDelete: (id: string) => Promise<void>
}

export function TaskDetailsPage({ tasks, onDelete }: TaskDetailsPageProps) {
    const { id } = useParams()
    const navigate = useNavigate()
    const { load } = useTags()
    const [pending, setPending] = useState(false)
    const [deleteError, setDeleteError] = useState('')
    const task = tasks.find((item) => item.id === id)

    if (!task) {
        return (
            <section>
                <h1>Задача не найдена</h1>
                <Link to="/tasks" className="btn">К списку задач</Link>
            </section>
        )
    }

    const taskId = task.id
    const taskTitle = task.title
    const tagName = load.status === 'success'
        ? load.data.find((t) => t.id === task.tag)?.name ?? task.tag
        : task.tag

    async function handleDelete() {
        if (pending) return
        if (!window.confirm(`Удалить задачу «${taskTitle}»?`)) return
        try {
            setPending(true)
            setDeleteError('')
            await onDelete(taskId)
            navigate('/tasks', { replace: true })
        } catch (e: unknown) {
            setDeleteError(e instanceof Error ? e.message : 'Не удалось удалить задачу.')
            setPending(false)
        }
    }

    return (
        <section>
            <h1>{task.title}</h1>
            <p>{task.description}</p>

            <dl className="task-details-meta">
                <dt>Статус</dt>
                <dd>
                    <span className={`badge badge-status-${task.status}`}>
                        {statusLabels[task.status]}
                    </span>
                </dd>
                <dt>Приоритет</dt>
                <dd>
                    <span className={`badge badge-priority-${task.priority}`}>
                        {priorityLabels[task.priority]}
                    </span>
                </dd>
                <dt>Срок</dt>
                <dd>{task.dueDate}</dd>
                <dt>Тег</dt>
                <dd>{tagName}</dd>
            </dl>

            {deleteError && <p role="alert">{deleteError}</p>}

            <div className="task-actions">
                <Link to={`/tasks/${task.id}/edit`} className="btn btn-primary">
                    Редактировать
                </Link>
                <button
                    type="button"
                    className="btn btn-danger"
                    disabled={pending}
                    onClick={handleDelete}
                >
                    {pending ? 'Удаляем…' : 'Удалить'}
                </button>
                <Link to="/tasks" className="btn">К списку задач</Link>
            </div>
        </section>
    )
}