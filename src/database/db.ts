import mongoose, { model, Schema } from "mongoose";

//User Schema
const User = new Schema({
    FirstName: {type:String, required: true},
    LastName: {type: String, required: true},
    Email: {type: String, unique:true, required: true},
    password: {type: String, required: true}, //hashed
    createdAt: {type: Date, default: Date.now},
    updatedAt: {type: Date, default: Date.now}
}, { timestamps: true })

//Admin Schema
const Admin = new Schema({
    FirstName: {type:String, required: true},
    LastName: {type: String, required: true},
    Email: {type: String, unique:true, required: true},
    password: {type: String, required: true}, //hashed
    createdAt: {type: Date, default: Date.now},
    updatedAt: {type: Date, default: Date.now}
}, { timestamps: true })

//Category/Tag Schema
const Category = new Schema({
    name: {type: String, enum: ["Politics", "Technology", "Educational"], required:true},
    description: String,
    createdAt: {type: Date, default: Date.now}

}, { timestamps: true })

//Content Schema
const Content = new Schema({
    userId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required:true},
    type: {type: String, enum:["link","post"], required: true},
    title: {type: String, required:true},
    description: String,
    url: String, //For links
    content: String, //For posts
    category: {type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true},
    tags: [String], //custom tags for organization
    isPublic: {type: Boolean, default:false},
    views: {type:Number, default:0},
    likes: [{type: mongoose.Schema.Types.ObjectId , ref: "User"}],
    createdAt: {type: Date, default:Date.now},
    updatedAt: {type: Date, default: Date.now}

}, { timestamps: true })


// Comment Schema
const Comment = new Schema({
    contentId: {type:mongoose.Schema.Types.ObjectId, ref: "Content", required:true},
    userId: {type:mongoose.Schema.Types.ObjectId, ref: "User", required: true},
    text: {type: String, required: true},
    createdAt: {type: Date, default: Date.now},
    updatedAt: {type:Date, default: Date.now}
}, { timestamps: true })

//Collection Schema
const Collection = new Schema({
    userId: {type:mongoose.Schema.Types.ObjectId, ref: "User",required: true},
    name: {type: String, required: true},
    description: String,
    contents: {type:mongoose.Schema.Types.ObjectId, ref: "Content"},
    createdAt: {type:Date, default: Date.now}
})

Content.index({ userId: 1, createdAt: -1 })
Content.index({ category: 1, isPublic: 1, createdAt: -1 })
Comment.index({ contentId: 1, createdAt: -1 })

export const UserModel = model("User", User, "users")
export const AdminModel = model("Admin", Admin, "admins")
export const CategoryModel = model("Category", Category, "categories")
export const ContentModel = model("Content", Content, "contents")
export const CommentModel = model("Comment", Comment, "comments")
export const CollectionModel = model("Collection", Collection, "collections")