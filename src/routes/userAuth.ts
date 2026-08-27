import { type Request, type Response, Router } from "express"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import z from "zod"
import { UserModel } from "../database/db.js"
import dotenv from "dotenv"
export const users = Router()
dotenv.config()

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
    password: z.string().min(6).max(14),
})

users.post("/signup", async (req:Request, res: Response) => {

    try {

        

        const ParsedWithSuccess = signupSchema.safeParse(req.body)
        if(!ParsedWithSuccess.success){
            console.log(ParsedWithSuccess);
            
            return res.status(400).json({
                success: false,
                message:"Incorrect format",
                error: ParsedWithSuccess.error
            })
        }

        
        
        
        const {FirstName, LastName, Email, password} = ParsedWithSuccess.data
        const normalizedEmail = Email.toLowerCase()
        const existingUser = await UserModel.findOne({Email: normalizedEmail})
        if(existingUser){
            return res.status(400).json({
                success: false,
                message: "User already exist"
            })
        }

        const hashedPassword = await bcrypt.hash(ParsedWithSuccess.data.password, 10)

        await UserModel.create({
            FirstName: FirstName,
            LastName: LastName,
            Email: normalizedEmail,
            password: hashedPassword
        })
        
        return res.status(200).json({
            success: true,
            message: "Signup Successfully"
        })





    } catch (error) {  
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
        

    }    

})

users.post("/signin", async(req:Request, res: Response) => {

    

    try {
        const parsedWithSuccess = signinSchema.safeParse(req.body)
        if(!parsedWithSuccess.success){
            return res.status(400).json({
                success: false,
                message: "Incorrect format",
                error: parsedWithSuccess.error
            })

        }

        const {Email, password} = parsedWithSuccess.data
        const normalizedEmail = Email.toLowerCase()
        const user = await UserModel.findOne({Email: normalizedEmail})
        if(!user){
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }

        const isPasswordMatched = await bcrypt.compare(password, user.password)
        
        if(!isPasswordMatched){
            return res.status(401).json({
                success: false,
                message: "Incorrect Password"
            })
        }

        if(!process.env.JWT_SECRET_KEY){
            return res.status(500).json({
                success: false,
                message: "JWT Secret key is not configured"
            })
        }

        const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET_KEY, {expiresIn: "1h"})

        return res.status(200).json({
            success: true,
            message: "Signin Successfully",
            token: token,
            user: {
                _id: user._id,
                FirstName: user.FirstName,
                LastName: user.LastName,
                Email: user.Email
            }
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }
})