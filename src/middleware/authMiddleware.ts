import jwt from "jsonwebtoken"
import type { Request, Response, NextFunction } from "express"
import "dotenv/config"

type UserToken = jwt.JwtPayload & { userId: string }

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authorization = req.headers.authorization
    const secret = process.env.JWT_SECRET_KEY

    if (!authorization?.startsWith("Bearer ") || !secret) {
        return res.status(401).json({ success: false, message: "Unauthorized" })
    }

    const token = authorization.slice("Bearer ".length)
    try {
        const decodedToken = jwt.verify(token, secret)
        if (typeof decodedToken === "string" || typeof decodedToken.userId !== "string") {
            return res.status(401).json({ success: false, message: "Unauthorized" })
        }

        req.userId = (decodedToken as UserToken).userId
        return next()
    } catch {
        return res.status(401).json({ success: false, message: "Unauthorized" })
    }
}