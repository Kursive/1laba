function required(name: string): string {
    const value = process.env[name]
    if (!value) throw new Error(`Не задана переменная окружения ${name}`)
    return value
}

export const supabaseUrl = required('SUPABASE_URL')
export const publishableKey = required('SUPABASE_PUBLISHABLE_KEY')
export const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

const rawPort = process.env.PORT ?? '3000'
export const port = Number(rawPort)
if (!Number.isInteger(port) || port < 1) {
    throw new Error('PORT must be a positive integer')
}

export const host = process.env.HOST ?? '0.0.0.0'