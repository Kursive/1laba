const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export class ApiError extends Error {
    status: number
    fields?: Record<string, string>
    constructor(
        status: number,
        error?: { message?: string; fields?: Record<string, string> },
    ) {
        super(error?.message ?? `Ошибка API: ${status}`)
        this.status = status
        this.fields = error?.fields
    }
}

export async function apiFetch<T>(
    path: string,
    accessToken: string,
    init: RequestInit = {},
): Promise<T> {
    let response: Response
    try {
        response = await fetch(`${apiBaseUrl}${path}`, {
            ...init,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
                ...init.headers,
            },
        })
    } catch {
        throw new Error('API недоступен. Проверьте, что backend запущен.')
    }

    const payload = await response.json().catch(() => null)
    if (!response.ok) {
        if (response.status === 401) {
            throw new ApiError(401, { message: 'Сессия истекла. Войдите снова.' })
        }
        throw new ApiError(response.status, payload?.error)
    }
    return payload.data as T
}