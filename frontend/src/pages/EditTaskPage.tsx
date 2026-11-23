import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { TaskForm } from '../components/TaskForm'
import { getTask } from '../services/tasks'
import type { Task, TaskDraft } from '../types/task'

type EditTaskPageProps = {
    onUpdate: (id: string, draft: TaskDraft) => Promise<void>
}

type TaskLoad =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'success'; task: Task | null }

export function EditTaskPage({ onUpdate }: EditTaskPageProps) {
    const { id } = useParams()
    const navigate = useNavigate()
    const [load, setLoad] = useState<TaskLoad>({ status: 'loading' })
    const [attempt, setAttempt] = useState(0)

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
                <div role="alert">
                    <p>{load.message}</p>
                    <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>
                        Повторить
                    </button>
                </div>
                <Link to="/tasks" className="btn">К списку задач</Link>
            </section>
        )
    }

    const task = load.task
    if (!task) {
        return (
            <section>
                <h1>Задача не найдена</h1>
                <Link to="/tasks">К списку задач</Link>
            </section>
        )
    }

    const taskId = task.id

    const initialValues: TaskDraft = {
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: task.dueDate,
        priority: task.priority,
        tag: task.tag,
    }

    async function handleSave(draft: TaskDraft): Promise<void> {
        await onUpdate(taskId, draft)
        navigate(`/tasks/${taskId}`)
    }

    return (
        <section>
            <h1>Редактирование задачи</h1>
            <TaskForm
                key={taskId}
                initialValues={initialValues}
                onSave={handleSave}
                onCancel={() => navigate(`/tasks/${taskId}`)}
            />
        </section>
    )
}