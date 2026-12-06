import { createClient } from '@supabase/supabase-js'
import { publishableKey, supabaseUrl } from './config.js'

// Только для проверки токена через getUser
export const authClient = createClient(supabaseUrl, publishableKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
    },
})

// Новый клиент на каждый запрос, с токеном этого пользователя
export function createUserClient(token: string) {
    return createClient(supabaseUrl, publishableKey, {
        accessToken: async () => token,
    })
}