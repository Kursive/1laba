import type { PostgrestError } from '@supabase/supabase-js'
import { HttpError } from './validation.js'

export function mapSupabaseError(error: PostgrestError): HttpError {
    
    if (error.code === '23503') {
        return new HttpError(400, 'VALIDATION_ERROR', 'Связанная запись не найдена',
            { tag: 'Такого тега нет' })
    }
    
    if (['23514', '23502', '22P02', '22007'].includes(error.code)) {
        return new HttpError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку')
    }
    
    if (error.code === '23505') {
        return new HttpError(409, 'CONFLICT', 'Такая запись уже существует')
    }
    
    if (error.code === '42501') {
        return new HttpError(403, 'FORBIDDEN', 'Нет доступа')
    }
    console.error('Supabase error:', error.code, error.message)
    return new HttpError(500, 'INTERNAL_ERROR', 'Ошибка сервера')
}