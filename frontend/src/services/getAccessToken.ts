
import { supabase } from '../lib/supabase'

export async function getAccessToken(): Promise<string> {
    const { data, error } = await supabase.auth.getSession()

    if (error || !data.session?.access_token) {
        throw new Error('Сессия отсутствует. Войдите снова.')
    }

    return data.session.access_token
}
