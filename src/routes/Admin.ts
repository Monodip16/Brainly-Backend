import express from 'express'
import { type Request, type Response} from 'express'
import z, { success } from 'zod'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import "dotenv/config"

import Router from 'express'
import { AdminModel } from '../database/db.js'

export const AdminRouter = Router()
const signupSchema = z.object({
    FirstName: z.string().min(3).max(30),
    LastName: z.string().min(1).max(20),
    Email: z.email(),
    password: z.string().min(6).max(14),
    confirmPassword: z.string().min(6).max(14),

}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
})

const signinSchema = z.object({
    Email: z.email(),
    password: z.string().min(6).max(14)
})

AdminRouter.post("/signup", async(req:Request, res: Response) => {

    try {
        const ParsedWithSuccess = signupSchema.safeParse(req.body);
        if(!ParsedWithSuccess.success){
            return res.status(401).json({
                success: false,
                error: ParsedWithSuccess.error,
                message: "Incorrect format"
            })
        }

        const {FirstName, LastName, Email, password} = ParsedWithSuccess.data
        const normalizedEmail = Email.toLowerCase()

        const existingUser = await AdminModel.findOne({Email: normalizedEmail})

        if(existingUser){
            return res.status(403).json({
                success: false,
                message: "User Already Exists"
            })
        }

        const hashedPassword = await bcrypt.hash(ParsedWithSuccess.data.password, 10)

        const user = await AdminModel.create({
            FirstName: FirstName,
            LastName: LastName,
            Email: normalizedEmail,
            password: hashedPassword

        })

        res.status(201).json({
            success: true,
            message: "Registered Successfully",
            user: user._id
        })

        
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Registration failed"
        })
        
        
    }
})

AdminRouter.post("/signin", async(req:Request, res: Response) => {
    try {
        const parsedWithSuccess = signinSchema.safeParse(req.body);
        if(!parsedWithSuccess.success){
            return res.status(401).json({
                success: false,
                message: "Incorret format",
                error: parsedWithSuccess.error
            })
        }

        const {Email, password} = parsedWithSuccess.data
        const normalizedEmail = Email.toLowerCase()
        const admin = await AdminModel.findOne({Email: normalizedEmail})
        if(!admin){
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            })
        }

        const MatchedPassword = await bcrypt.compare(password, admin.password)

        if(!MatchedPassword){
            return res.status(401).json({
                success: false,
                message: "Incorrect Password"
            })
        }

        if(!process.env.JWT_SECRET_ADMIN_KEY){
            return res.status(500).json({
                success: false,
                message: "JWT secret key is not configured"
            }
            )
        }

        const token = jwt.sign({id: admin._id},process.env.JWT_SECRET_ADMIN_KEY, {expiresIn: '1h'})

        return res.status(200).json({
            success: true,
            message: "Signin Successfully",
            token: token,
            user: {
                _id: admin?._id,
                FirstName: admin?.FirstName,
                LastName: admin?.LastName,
                Email: admin?.Email
            }
        })
    } catch (error) {
       console.log(error);
       return res.status(500).json({
        success: false,
        message: "Internal server error"
       })
        
    }
})