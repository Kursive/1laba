import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'

const appTitle: string = 'Task Tracker'

type AppLayoutProps = {
    email: string
    onSignOut: () => Promise<void>
}

export function AppLayout({ email, onSignOut }: AppLayoutProps) {
    const [signOutError, setSignOutError] = useState('')
    const [pending, setPending] = useState(false)

    async function handleSignOut() {
        try {
            setPending(true)
            setSignOutError('')
            await onSignOut()
        } catch (e: unknown) {
            setSignOutError(e instanceof Error ? e.message : 'Не удалось выйти.')
        } finally {
            setPending(false)
        }
    }

    return (
        <div className="app">
            <header>
                <p className="app-title">{appTitle}</p>
                <p>Личные задачи, сроки и прогресс.</p>
                {email && (
                    <nav aria-label="Основная навигация">
                        <NavLink to="/tasks" end>Задачи</NavLink>
                        <NavLink to="/tasks/new">Создать</NavLink>
                        <NavLink to="/summary">Сводка</NavLink>
                    </nav>
                )}
                {email && (
                    <p>
                        <span>{email}</span>{' '}
                        <button
                            type="button"
                            className="btn"
                            onClick={handleSignOut}
                            disabled={pending}
                        >
                            Выйти
                        </button>
                    </p>
                )}
                {signOutError && <p role="alert">{signOutError}</p>}
            </header>
            <main>
                <Outlet />
            </main>
        </div>
    )
}