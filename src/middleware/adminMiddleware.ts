import jwt from "jsonwebtoken"
import "dotenv/config"
import type { Request, Response, NextFunction } from "express"

export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authorization = req.headers.authorization
    const secret = process.env.JWT_SECRET_ADMIN_KEY

    if (!authorization?.startsWith("Bearer ") || !secret) {
        return res.status(401).json({ success: false, message: "Unauthorized" })
    }

    try {
        const decodedToken = jwt.verify(authorization.slice("Bearer ".length), secret)
        if (typeof decodedToken === "string" || typeof decodedToken.id !== "string") {
            return res.status(401).json({ success: false, message: "Unauthorized" })
        }

        req.userId = decodedToken.id
        return next()
    } catch {
        return res.status(401).json({ success: false, message: "Unauthorized" })
    }
}