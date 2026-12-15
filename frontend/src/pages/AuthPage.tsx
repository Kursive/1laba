import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../lib/supabase'

type Mode = 'signin' | 'signup'

export function AuthPage() {
    const navigate = useNavigate()

    const [mode, setMode] = useState<Mode>('signin')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [pending, setPending] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const isSignup = mode === 'signup'

    function switchMode(next: Mode) {
        setMode(next)
        setError('')
        setMessage('')
        setPassword('')
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (pending) return

        setError('')
        setMessage('')

        if (!email.trim()) {
            setError('Введите email.')
            return
        }
        if (isSignup && password.length < 8) {
            setError('Пароль должен содержать не менее 8 символов.')
            return
        }
        if (!isSignup && !password) {
            setError('Введите пароль.')
            return
        }

        try {
            setPending(true)

            if (isSignup) {
                const { data, error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password,
                    options: { emailRedirectTo: window.location.origin },
                })
                if (error) throw error

                if (data.session) {
                    navigate('/tasks', { replace: true })
                } else {
                    setMessage('Проверьте почту и подтвердите регистрацию.')
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                })
                if (error) throw error

                navigate('/tasks', { replace: true })
            }
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Не удалось выполнить запрос.')
        } finally {
            setPending(false)
        }
    }

    return (
        <section className="auth-wrap">
            <div className="auth-card">
                <h1>{isSignup ? 'Создать аккаунт' : 'С возвращением'}</h1>
                <p className="lead">
                    {isSignup
                        ? 'Зарегистрируйтесь, чтобы вести личные задачи.'
                        : 'Войдите, чтобы увидеть свои задачи.'}
                </p>

                <div className="tabs" role="tablist" aria-label="Режим формы">
                    <button
                        type="button"
                        role="tab"
                        className="tab"
                        aria-selected={!isSignup}
                        disabled={pending}
                        onClick={() => switchMode('signin')}
                    >
                        Вход
                    </button>
                    <button
                        type="button"
                        role="tab"
                        className="tab"
                        aria-selected={isSignup}
                        disabled={pending}
                        onClick={() => switchMode('signup')}
                    >
                        Регистрация
                    </button>
                </div>

                <form className="task-form" onSubmit={handleSubmit} noValidate>
                    <div className="field">
                        <label htmlFor="auth-email">Email</label>
                        <input
                            id="auth-email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={email}
                            disabled={pending}
                            required
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="auth-password">Пароль</label>
                        <input
                            id="auth-password"
                            type="password"
                            autoComplete={isSignup ? 'new-password' : 'current-password'}
                            placeholder={isSignup ? 'Не менее 8 символов' : 'Ваш пароль'}
                            value={password}
                            disabled={pending}
                            required
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary" disabled={pending}>
                            {pending
                                ? 'Подождите…'
                                : isSignup ? 'Зарегистрироваться' : 'Войти'}
                        </button>
                    </div>
                </form>

                {error && <p className="form-error" role="alert">{error}</p>}
                {message && <p className="form-success" role="status">{message}</p>}
            </div>
        </section>
    )
}