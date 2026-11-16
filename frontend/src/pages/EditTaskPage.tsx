import { Link, useNavigate, useParams } from 'react-router'
import { TaskForm } from '../components/TaskForm'
import type { Task, TaskDraft } from '../types/task'

type EditTaskPageProps = {
    tasks: Task[]
    onUpdate: (id: string, draft: TaskDraft) => Promise<void>
}

export function EditTaskPage({ tasks, onUpdate }: EditTaskPageProps) {
    const { id } = useParams()
    const navigate = useNavigate()
    const task = tasks.find((item) => item.id === id)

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