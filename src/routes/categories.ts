import { Router, type Request, type Response } from "express"
import mongoose from "mongoose"
import { CategoryModel } from "../database/db.js"
import { adminMiddleware } from "../middleware/adminMiddleware.js"
import z from "zod"

export const categoryRoute = Router()

const categorySchema = z.object({
    name: z.enum(["Politics", "Technology", "Educational"]),
    description: z.string().trim().max(255).optional(),
})
const objectId = z.string().refine(mongoose.isValidObjectId, "Invalid category ID")

categoryRoute.get("/", async (_req: Request, res: Response) => {
    try {
        const categories = await CategoryModel.find().sort({ name: 1 })
        return res.json({ success: true, categories })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Unable to fetch categories" })
    }
})

categoryRoute.get("/:id", async (req: Request, res: Response) => {
    const parsedId = objectId.safeParse(req.params.id)
    if (!parsedId.success) {
        return res.status(400).json({ success: false, message: "Invalid category ID" })
    }

    try {
        const category = await CategoryModel.findById(parsedId.data)
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" })
        }
        return res.json({ success: true, category })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Unable to fetch category" })
    }
})

categoryRoute.post("/", adminMiddleware, async (req: Request, res: Response) => {
    const parsed = categorySchema.safeParse(req.body)
    if (!parsed.success) {
        return res.status(400).json({ success: false, message: "Invalid category data", error: parsed.error })
    }

    try {
        const {name, description} = parsed.data
        const category = await CategoryModel.create({name, ...(description !== undefined ? {description} : {})})
        return res.status(201).json({ success: true, category })
    } catch (error: unknown) {
        console.error(error)
        if (error instanceof mongoose.Error.ValidationError) {
            return res.status(400).json({ success: false, message: "Invalid category data" })
        }
        return res.status(500).json({ success: false, message: "Unable to create category" })
    }
})

categoryRoute.patch("/:id", adminMiddleware, async (req: Request, res: Response) => {
    const parsedId = objectId.safeParse(req.params.id)
    const parsedBody = categorySchema.partial().safeParse(req.body)
    if (!parsedId.success || !parsedBody.success || Object.keys(parsedBody.data).length === 0) {
        return res.status(400).json({ success: false, message: "Invalid category update" })
    }

    try {
        const category = await CategoryModel.findByIdAndUpdate(parsedId.data, parsedBody.data, {
            new: true,
            runValidators: true,
        })
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" })
        }
        return res.json({ success: true, category })
    } catch (error) {
        console.error(error)
        return res.status(400).json({ success: false, message: "Unable to update category" })
    }
})

categoryRoute.delete("/:id", adminMiddleware, async (req: Request, res: Response) => {
    const parsedId = objectId.safeParse(req.params.id)
    if(!parsedId.success){
        return res.status(400).json({success: false, message: "Invalid category ID"})
    }

    try {
       const deletedCategory = await CategoryModel.findByIdAndDelete(parsedId.data)
       if(!deletedCategory) {
        return res.status(404).json({success: false, message: "Category not found"})
       }
       return res.json({success: true, message: "Category Deleted Successfully"})

    } catch (err) {
        console.error(err);
        return res.status(500).json({success: false, message: "Something went wrong"})
    }
})