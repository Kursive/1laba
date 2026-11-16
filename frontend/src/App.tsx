import { Navigate, Route, Routes } from 'react-router'
import { useEffect, useState } from 'react'
import { AppLayout } from './app/AppLayout'
import { TasksPage } from './pages/TasksPage'
import { TaskDetailsPage } from './pages/TaskDetailsPage'
import { NewTaskPage } from './pages/NewTaskPage'
import { EditTaskPage } from './pages/EditTaskPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { AuthPage } from './pages/AuthPage'
import { RequireAuth } from './components/RequireAuth'
import { useAuth } from './hooks/useAuth'
import { supabase } from './lib/supabase'
import {
    getTasks,
    createTask as createTaskRow,
    updateTask as updateTaskRow,
    deleteTask as deleteTaskRow,
} from './services/tasks'
import type { Task, TaskDraft } from './types/task'

import './App.css'

type TasksData = { userId: string; tasks: Task[] }

function errorText(e: unknown): string {
    return e instanceof Error ? e.message : 'Не удалось загрузить задачи.'
}

export default function App() {
    const auth = useAuth()
    const userId = auth.status === 'authenticated' ? auth.session.user.id : null
    const email = auth.status === 'authenticated' ? auth.session.user.email ?? '' : ''

    const [data, setData] = useState<TasksData | null>(null)
    const [loadError, setLoadError] = useState('')
    const [attempt, setAttempt] = useState(0)

    // Список показывается только если он принадлежит текущему пользователю.
    const tasks: Task[] = data && data.userId === userId ? data.tasks : []
    const loading = userId !== null && data?.userId !== userId && !loadError

    useEffect(() => {
        if (!userId) {
            setData(null)
            setLoadError('')
            return
        }
        let active = true
        setLoadError('')
        getTasks()
            .then((list) => { if (active) setData({ userId, tasks: list }) })
            .catch((e: unknown) => { if (active) setLoadError(errorText(e)) })
        return () => { active = false }
    }, [userId, attempt])

    async function reload(): Promise<void> {
        if (!userId) return
        try {
            const list = await getTasks()
            setData({ userId, tasks: list })
        } catch (e: unknown) {
            setLoadError(errorText(e))
        }
    }

    async function createTask(draft: TaskDraft): Promise<string> {
        const created = await createTaskRow(draft)
        await reload()
        return created.id
    }

    async function updateTask(id: string, draft: TaskDraft): Promise<void> {
        await updateTaskRow(id, draft)
        await reload()
    }

    async function deleteTask(id: string): Promise<void> {
        await deleteTaskRow(id)
        await reload()
    }

    async function handleSignOut(): Promise<void> {
        const { error } = await supabase.auth.signOut({ scope: 'local' })
        if (error) throw error
    }

    const status = loading ? (
        <p role="status">Загрузка…</p>
    ) : loadError ? (
        <div role="alert">
            <p>{loadError}</p>
            <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>
                Повторить
            </button>
        </div>
    ) : null

    return (
        <Routes>
            <Route element={<AppLayout email={email} onSignOut={handleSignOut} />}>
                <Route index element={<Navigate to="/tasks" replace />} />

                <Route
                    path="auth"
                    element={
                        auth.status === 'authenticated'
                            ? <Navigate to="/tasks" replace />
                            : <AuthPage />
                    }
                />

                <Route element={<RequireAuth auth={auth} />}>
                    <Route path="tasks" element={status ?? <TasksPage tasks={tasks} />} />
                    <Route path="tasks/new" element={<NewTaskPage onCreate={createTask} />} />
                    <Route path="tasks/:id" element={
                        status ?? <TaskDetailsPage tasks={tasks} onDelete={deleteTask} />
                    } />
                    <Route path="tasks/:id/edit" element={
                        status ?? <EditTaskPage tasks={tasks} onUpdate={updateTask} />
                    } />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    )
}