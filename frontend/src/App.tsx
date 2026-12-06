import { Navigate, Route, Routes } from 'react-router'
import { useEffect, useState } from 'react'
import { AppLayout } from './app/AppLayout'
import { TasksPage } from './pages/TasksPage'
import { TaskDetailsPage } from './pages/TaskDetailsPage'
import { NewTaskPage } from './pages/NewTaskPage'
import { EditTaskPage } from './pages/EditTaskPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { AuthPage } from './pages/AuthPage'
import { SummaryPage } from './pages/SummaryPage'
import { RequireAuth } from './components/RequireAuth'
import { useAuth } from './hooks/useAuth'
import { supabase } from './lib/supabase'
import {
    getTasks,
    createTaskViaApi,
    updateTask as updateTaskRow,
    deleteTask as deleteTaskRow,
    emptyTaskFilters,
} from './services/tasks'
import type { TaskFilters } from './services/tasks'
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
    // Токен берём из актуальной сессии, её обновляет useAuth при refresh
    const accessToken = auth.status === 'authenticated' ? auth.session.access_token : null

    const [filters, setFilters] = useState<TaskFilters>(emptyTaskFilters)
    const [data, setData] = useState<TasksData | null>(null)
    const [loadError, setLoadError] = useState('')
    const [loadingList, setLoadingList] = useState(false)
    const [attempt, setAttempt] = useState(0)

    // Список показывается только если он принадлежит текущему пользователю.
    const tasks: Task[] = data && data.userId === userId ? data.tasks : []

    useEffect(() => {
        if (!userId) {
            setData(null)
            setLoadError('')
            setLoadingList(false)
            setFilters(emptyTaskFilters)
            return
        }
        let active = true
        setLoadError('')
        setLoadingList(true)
        getTasks(filters)
            .then((list) => { if (active) setData({ userId, tasks: list }) })
            .catch((e: unknown) => { if (active) setLoadError(errorText(e)) })
            .finally(() => { if (active) setLoadingList(false) })
        return () => { active = false }
    }, [userId, filters, attempt])

    async function reload(): Promise<void> {
        if (!userId) return
        try {
            const list = await getTasks(filters)
            setData({ userId, tasks: list })
        } catch (e: unknown) {
            setLoadError(errorText(e))
        }
    }

    // Создание: React -> Node -> Supabase
    async function createTask(draft: TaskDraft): Promise<string> {
        if (!accessToken) throw new Error('Сессия истекла. Войдите снова.')
        const created = await createTaskViaApi(draft, accessToken)
        await reload()
        return created.id
    }

    // Обновление и удаление пока идут напрямую в Supabase под RLS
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
                    <Route path="tasks" element={
                        <TasksPage
                            tasks={tasks}
                            filters={filters}
                            loading={loadingList}
                            error={loadError}
                            onApplyFilters={setFilters}
                            onRetry={() => setAttempt((n) => n + 1)}
                        />
                    } />
                    <Route path="tasks/new" element={<NewTaskPage onCreate={createTask} />} />
                    <Route path="tasks/:id" element={<TaskDetailsPage onDelete={deleteTask} />} />
                    <Route path="tasks/:id/edit" element={<EditTaskPage onUpdate={updateTask} />} />
                    <Route path="summary" element={<SummaryPage accessToken={accessToken} />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    )
}