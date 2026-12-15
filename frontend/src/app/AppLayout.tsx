import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'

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
            <header className="app-header">
                <div className="app-header-inner">
                    <Link to="/tasks" className="brand">
                        <span className="brand-mark" aria-hidden="true">✓</span>
                        <span>{appTitle}</span>
                    </Link>

                    {email && (
                        <nav className="main-nav" aria-label="Основная навигация">
                            <NavLink to="/tasks" end>Задачи</NavLink>
                            <NavLink to="/tasks/new">Создать</NavLink>
                            <NavLink to="/summary">Сводка</NavLink>
                        </nav>
                    )}

                    {email && (
                        <div className="user-box">
                            <span className="user-email" title={email}>{email}</span>
                            <button
                                type="button"
                                className="btn btn-sm"
                                onClick={handleSignOut}
                                disabled={pending}
                            >
                                Выйти
                            </button>
                        </div>
                    )}
                </div>
                {signOutError && <p className="form-error" role="alert">{signOutError}</p>}
            </header>
            <main className="app-main">
                <Outlet />
            </main>
        </div>
    )
}