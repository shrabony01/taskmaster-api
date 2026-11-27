# TaskMaster API — Middleware project dev

A secure, modular RESTful API built with **Node.js**, **Express**, **MongoDB**, and **Mongoose**. TaskMaster provides user registration and login with **bcrypt** password hashing and **JSON Web Tokens (JWT)**, paired with strict ownership-based authorization so users can only view, modify, or delete their own projects and nested tasks.

## Tech Stack

* **Runtime & Framework:** Node.js (ES Modules), Express.js
* **Database & ODM:** MongoDB Atlas, Mongoose
* **Authentication & Security:** `bcrypt`, `jsonwebtoken` (JWT), `dotenv`
* **Testing & Development:** Postman, Nodemon

# Verification & Testing Summary
All endpoints and security boundaries were tested end-to-end in Postman:

Unauthenticated Access: Requests to protected routes without a Bearer token return 401 Unauthorized.

Duplicate Registration: Attempting to register with an existing email returns 400 Bad Request.

Cross-User Isolation: Secondary test user (bob) receives [] on GET /api/projects and 403 Forbidden when attempting to read, create, update, or delete projects or tasks owned by alice.

Cascade Cleanup: Deleting a project removes both the project document and all tasks referencing that project.

# Reflection Questions
# Why is authentication separated from authorization in this API?

Authentication (authMiddleware) verifies who the requester is by validating the JWT signature and attaching req.user (returning 401 Unauthorized if missing or invalid). Authorization happens inside the route handlers by verifying whether req.user._id matches project.user (returning 403 Forbidden if another logged-in user tries to access someone else's data). Separating them keeps token verification reusable across all routes while enforcing resource-specific ownership rules.

# How is ownership enforced for nested tasks that do not store a user field directly?

Each Task stores a project reference (Schema.Types.ObjectId pointing to Project), and each Project stores a user reference pointing to User. Before creating, listing, updating, or deleting a task, the route fetches the parent Project and compares project.user.toString() against req.user._id so unauthorized users cannot access tasks indirectly.

# What debugging challenges came up during development and how were they resolved?

During Postman verification, POST /api/projects initially returned a Mongoose validation error because the schema field was capitalized (User) while the route passed lowercase user. Aligning the schema key to lowercase user and fixing minor syntax typos in userRoutes.js resolved the issue and allowed full CRUD and 403 isolation testing to pass.