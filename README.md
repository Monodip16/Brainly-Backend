# Brainly API

A TypeScript and Express REST API backed by MongoDB for users, admins, content, categories, and comments.

## Requirements

- Node.js 18 or newer
- MongoDB running locally or a MongoDB connection string
- npm

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root. You can copy `.env.example` and replace the secret values:

```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/brainly
JWT_SECRET_KEY=replace-with-a-long-random-user-secret
JWT_SECRET_ADMIN_KEY=replace-with-a-long-random-admin-secret
```

3. Build the project:

```bash
npm run build
```

4. Start the API:

```bash
npm start
```

For development, use:

```bash
npm run dev
```

The API listens on `http://localhost:4000` by default. The server starts only after MongoDB connects successfully.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled server |
| `npm run dev` | Build and run the server |

## Authentication

User-protected endpoints require this header:

```http
Authorization: Bearer <user-token>
```

Admin-protected endpoints require an admin token in the same header format.

## API Endpoints

Base URL: `http://localhost:4000/api/v1`

### Users

- `POST /users/signup` - Register a user
- `POST /users/signin` - Sign in and receive a user JWT

Signup body:

```json
{
  "FirstName": "Aman",
  "LastName": "Kumar",
  "Email": "aman@example.com",
  "password": "secret123",
  "confirmPassword": "secret123"
}
```

### Admin

- `POST /Admin/signup` - Register an admin
- `POST /Admin/signin` - Sign in and receive an admin JWT

Admin signup should normally be protected or disabled in production. The current route is public.

### Content

All content endpoints require a user token.

- `POST /content` - Create content
- `GET /content` - List the current user's content; supports `page` and `limit`
- `GET /content/:id` - Get one of the current user's content items
- `PUT /content` - Update content using a body containing `contentId`
- `DELETE /content` - Delete content using a body containing `contentId`

Create/update content supports `type: "link"` or `type: "post"`. Links require `url`; posts require `content`.

### Categories

- `GET /categories` - List categories
- `GET /categories/:id` - Get one category
- `POST /categories` - Create a category; admin token required
- `PATCH /categories/:id` - Update a category; admin token required
- `DELETE /categories/:id` - Delete a category; admin token required

Allowed category names are `Politics`, `Technology`, and `Educational`.

### Comments

- `GET /comments/:contentId` - List comments for content
- `POST /comments` - Create a comment; user token required
- `PUT /comments/:commentId` - Update your own comment; user token required
- `DELETE /comments/:commentId` - Delete your own comment; user token required

Comment body:

```json
{
  "contentId": "<content-object-id>",
  "text": "A useful comment"
}
```

## Project Structure

```text
src/
  database/       MongoDB connection and Mongoose models
  middleware/     User and admin JWT middleware
  routes/         API route handlers
  types/          Express request type augmentation
  index.ts        Express app entry point
```

## Current Improvement Notes

- Protect or remove public admin signup before production deployment.
- Add automated tests for authentication, ownership checks, validation, and database failures.
- Add a health-check endpoint and graceful shutdown handling.
- Consider a centralized error handler and request logging.
- Validate that referenced content and categories exist before creating related records.
- Return the same account error for unknown users and wrong passwords to reduce account enumeration.
- Add indexes for frequent comment queries, especially `{ contentId: 1, createdAt: -1 }`.

## Security

Never commit `.env` or real JWT secrets. Use long, random, different secrets for users and admins, and use HTTPS in production.
