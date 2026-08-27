import Router from "express"
import type { Request, Response } from "express"
import z from "zod"
import mongoose from "mongoose"
import { CommentModel } from "../database/db.js"
import { authMiddleware } from "../middleware/authMiddleware.js"

export const commentRoute = Router()

const objectId = z.string().refine(mongoose.isValidObjectId, "Invalid content ID")
const commentSchema = z.object({
    contentId: objectId,
    text: z.string().trim().min(1).max(2000),
})
const commentUpdateSchema = commentSchema.pick({ text: true })

commentRoute.post("/", authMiddleware, async (req: Request, res: Response) => {
    const parsedBody = commentSchema.safeParse(req.body)

    if (!parsedBody.success || !req.userId) {
        return res.status(400).json({
            success: false,
            message: "Invalid comment data",
            error: parsedBody.success ? undefined : parsedBody.error,
        })
    }

    try {
        const comment = await CommentModel.create({
            contentId: parsedBody.data.contentId,
            userId: req.userId,
            text: parsedBody.data.text,
        })

        return res.status(201).json({ success: true, message: "Comment created successfully", comment })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
})

commentRoute.get("/:contentId", async (req: Request, res: Response) => {
    const parsedId = objectId.safeParse(req.params.contentId)

    if(!parsedId.success) {
        return res.status(400).json({success: false, message: "Invalid content ID"})

    }

    try {
        const comments = await CommentModel.find({ contentId: parsedId.data }).sort({ createdAt: -1 })
        return res.json({success: true, comments})
    } 
    catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Unable to fetch comments" })
    }

})

commentRoute.put("/:commentId", authMiddleware, async (req: Request, res: Response) => {
    const parsedId = objectId.safeParse(req.params.commentId)
    const parsedBody = commentUpdateSchema.safeParse(req.body)
    if (!parsedId.success || !parsedBody.success || !req.userId) {
        return res.status(400).json({ success: false, message: "Invalid comment data" })

    }
    try {
        const updatedComment = await CommentModel.findOneAndUpdate(
            { _id: parsedId.data, userId: req.userId },
            { $set: { text: parsedBody.data.text } },
            { new: true, runValidators: true },
        )
        if (!updatedComment) {
            return res.status(404).json({ success: false, message: "Comment not found or you are not the owner" })
        }

        return res.json({ success: true, message: "Comment updated successfully", comment: updatedComment })
    } catch (error) {
        console.error(error)
        return res.status(500).json({success: false, message: "Internal server error"})
    }
   

})

commentRoute.delete("/:commentId", authMiddleware, async (req: Request, res: Response) => {
    const parsedId = objectId.safeParse(req.params.commentId)
    if (!parsedId.success || !req.userId) {
        return res.status(400).json({ success: false, message: "Invalid comment ID" })
    }

    try {
        const deletedComment = await CommentModel.findOneAndDelete({
            _id: parsedId.data,
            userId: req.userId,
        })

        if (!deletedComment) {
            return res.status(404).json({ success: false, message: "Comment not found or you are not the owner" })
        }

        return res.json({ success: true, message: "Comment deleted successfully" })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
})