import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { priorityLabels, statusLabels } from '../components/TaskCard'
import { getTask } from '../services/tasks'
import type { Task } from '../types/task'

type TaskDetailsPageProps = {
    onDelete: (id: string) => Promise<void>
}

type TaskLoad =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'success'; task: Task | null }

export function TaskDetailsPage({ onDelete }: TaskDetailsPageProps) {
    const { id } = useParams()
    const navigate = useNavigate()
    const [load, setLoad] = useState<TaskLoad>({ status: 'loading' })
    const [attempt, setAttempt] = useState(0)
    const [pending, setPending] = useState(false)
    const [deleteError, setDeleteError] = useState('')

    useEffect(() => {
        if (!id) return
        let active = true
        setLoad({ status: 'loading' })
        getTask(id)
            .then((task) => { if (active) setLoad({ status: 'success', task }) })
            .catch((e: unknown) => {
                if (!active) return
                setLoad({
                    status: 'error',
                    message: e instanceof Error ? e.message : 'Не удалось загрузить задачу.',
                })
            })
        return () => { active = false }
    }, [id, attempt])

    if (load.status === 'loading') {
        return <p role="status">Загрузка…</p>
    }
    if (load.status === 'error') {
        return (
            <section>
                <div className="state state-error" role="alert">
                    <p>{load.message}</p>
                    <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>
                        Повторить
                    </button>
                </div>
                <p style={{ marginTop: 16 }}>
                    <Link to="/tasks" className="btn">К списку задач</Link>
                </p>
            </section>
        )
    }

    const task = load.task
    if (!task) {
        return (
            <section className="card">
                <h1>Задача не найдена</h1>
                <p className="lead">Возможно, она удалена или недоступна.</p>
                <Link to="/tasks" className="btn">К списку задач</Link>
            </section>
        )
    }

    const taskId = task.id
    const taskTitle = task.title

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
        <section className="card">
            <h1>{task.title}</h1>
            <p className="lead">{task.description || 'Описание не указано.'}</p>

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
                <dd><span className="badge badge-tag">#{task.tagName}</span></dd>
            </dl>

            {deleteError && <p className="form-error" role="alert">{deleteError}</p>}

            <div className="task-actions" style={{ marginTop: 16 }}>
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