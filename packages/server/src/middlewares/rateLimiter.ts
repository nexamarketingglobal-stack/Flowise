import { NextFunction, Request, Response } from 'express'
import { RateLimiterManager } from '../utils/rateLimit'

export const getRateLimiterMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        return RateLimiterManager.getInstance().getRateLimiter()(req, res, next)
    } catch (error) {
        next(error)
    }
}
