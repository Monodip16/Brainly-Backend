import { Router, type Request, type Response } from "express"
import mongoose from "mongoose"
import z from "zod"
import { ContentModel } from "../database/db.js"
import { authMiddleware } from "../middleware/authMiddleware.js"

const contentRoute = Router()
export default contentRoute

const objectId = z.string().refine(mongoose.isValidObjectId, "Invalid ID")
const contentSchema = z.object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(2000).optional(),
    type: z.enum(["link", "post"]),
    url: z.url().optional(),
    content: z.string().trim().optional(),
    category: objectId,
    tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
    isPublic: z.boolean().default(false),
}).superRefine((data, context) => {
    if (data.type === "link" && !data.url) {
        context.addIssue({ code: "custom", path: ["url"], message: "A link requires a URL" })
    }
    if (data.type === "post" && !data.content) {
        context.addIssue({ code: "custom", path: ["content"], message: "A post requires content" })
    }
})

const updateSchema = contentSchema.extend({ contentId: objectId })

contentRoute.post("/", authMiddleware, async (req: Request, res: Response) => {
    const parsed = contentSchema.safeParse(req.body)
    if (!parsed.success || !req.userId) {
        return res.status(400).json({ success: false, message: "Invalid content", error: parsed.success ? undefined : parsed.error })
    }

    try {
        const { title, description, type, url, content, category, tags, isPublic } = parsed.data
        await ContentModel.create({
            title, type, category, tags, isPublic, userId: req.userId,
            ...(description === undefined ? {} : { description }),
            ...(url === undefined ? {} : { url }),
            ...(content === undefined ? {} : { content }),
        })
        return res.status(201).json({ success: true, message: "Content created successfully" })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
})

contentRoute.put("/", authMiddleware, async (req: Request, res: Response) => {
    const parsed = updateSchema.safeParse(req.body)
    if (!parsed.success || !req.userId) {
        return res.status(400).json({ success: false, message: "Invalid content", error: parsed.success ? undefined : parsed.error })
    }

    const { contentId, title, description, type, url, content, category, tags, isPublic } = parsed.data
    const updates = {
        title, type, category, tags, isPublic,
        ...(description === undefined ? {} : { description }),
        ...(url === undefined ? {} : { url }),
        ...(content === undefined ? {} : { content }),
    }

    try {
        const result = await ContentModel.updateOne({ _id: contentId, userId: req.userId }, updates)
        if (result.matchedCount === 0) {
            return res.status(404).json({ success: false, message: "Content not found or you are not the owner" })
        }
        return res.json({ success: true, message: "Content updated successfully", contentId })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Content update failed" })
    }
})

contentRoute.delete("/", authMiddleware, async (req: Request, res: Response) => {
    const parsed = z.object({ contentId: objectId }).safeParse(req.body)
    if (!parsed.success || !req.userId) {
        return res.status(400).json({ success: false, message: "A valid contentId is required" })
    }

    try {
        const result = await ContentModel.deleteOne({ _id: parsed.data.contentId, userId: req.userId })
        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, message: "Content not found or you are not the owner" })
        }
        return res.json({ success: true, message: "Content deleted successfully" })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Content deletion failed" })
    }
})

contentRoute.get("/", authMiddleware, async (req: Request, res: Response) => {
    if (!req.userId) {
        return res.status(401).json({ success: false, message: "Unauthorized" })
    }

    const page = Math.max(Number(req.query.page) || 1, 1)
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100)
    try {
        const content = await ContentModel.find({ userId: req.userId })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
        return res.json({ content, page, limit })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Some error occurred" })
    }
})

contentRoute.get("/:id", authMiddleware, async (req: Request, res: Response) => {
    if (!req.userId || !mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid content ID" })
    }

    try {
        const content = await ContentModel.findOne({ _id: req.params.id, userId: req.userId })
        if (!content) {
            return res.status(404).json({ success: false, message: "Content not found or you are not the owner" })
        }
        return res.json({ success: true, content })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Some error occurred" })
    }
})
