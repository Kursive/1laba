
import type { NextFunction, Request, Response } from 'express'
import { authClient } from './supabase.js'
import { HttpError } from './validation.js'

export async function requireUser(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    const header = req.headers.authorization

    if (!header?.startsWith('Bearer ')) {
        next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход'))
        return
    }

    const token = header.slice(7).trim()

    if (!token) {
        next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход'))
        return
    }

    try {
        const { data, error } = await authClient.auth.getUser(token)

        if (error || !data.user) {
            next(new HttpError(401, 'UNAUTHORIZED', 'Сессия недействительна'))
            return
        }

        res.locals.auth = {
            token,
            userId: data.user.id,
        }

        next()
    } catch (e) 
    {
        next(e)
    }
}
