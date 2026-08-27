import express from "express"
import {users} from "./routes/userAuth.js"
import contentRoute  from "./routes/content.js"
import { AdminRouter } from "./routes/Admin.js"
import { categoryRoute } from "./routes/categories.js"
import { commentRoute } from "./routes/comments.js"
import { connectDatabase } from "./database/config.js"
import "dotenv/config"


const app = express()
app.use(express.json())

const port = Number(process.env.PORT ?? 4000)

app.use("/api/v1/users/", users)

app.use("/api/v1/content", contentRoute)

app.use("/api/v1/comments", commentRoute)

app.use("/api/v1/Admin", AdminRouter)

app.use("/api/v1/categories", categoryRoute)

connectDatabase()
	.then(() => {
		app.listen(port, () => {
			console.log(`Server listening on port ${port}`)
		})
	})
	.catch((error: unknown) => {
		console.error("Database connection failed", error)
		process.exit(1)
	})