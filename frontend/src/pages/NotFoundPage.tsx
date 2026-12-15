import { Link } from 'react-router'

export function NotFoundPage() {
    return (
        <section className="card">
            <h1>Страница не найдена</h1>
            <p className="lead">Такого адреса в приложении нет.</p>
            <Link to="/tasks" className="btn btn-primary">К списку задач</Link>
        </section>
    )
}