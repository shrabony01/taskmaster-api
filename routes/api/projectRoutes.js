import { Router } from "express";
import Project from "../../models/Project.js";
import Task from "../../models/Task.js";
import { authMiddleware } from "../../utils/auth.js";

const router = Router();

// Protect all /api/projects routes with JWT authentication
router.use(authMiddleware);

// Helper to fetch a project and verify current user ownership
async function verifyProjectOwner(projectId, userId, res) {
  const project = await Project.findById(projectId);

  if (!project) {
    res.status(404).json({ message: "Project not found." });
    return null;
  }

  if (project.user.toString() !== userId) {
    res
      .status(403)
      .json({ message: "Access denied. You do not own this project." });
    return null;
  }

  return project;
}

// POST /api/projects - Create a new project owned by the logged-in user
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Project name is required." });
    }

    const project = await Project.create({
      name,
      description,
      user: req.user._id,
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/projects - Get all projects owned by the currently logged-in user
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/projects/:id - Get a single project if owned by the logged-in user
router.get("/:id", async (req, res) => {
  try {
    const project = await verifyProjectOwner(req.params.id, req.user._id, res);
    if (!project) return;

    res.json(project);
  } catch (err) {
    res.status(400).json({ message: "Invalid project ID." });
  }
});

// PUT /api/projects/:id - Update a project if owned by the logged-in user
router.put("/:id", async (req, res) => {
  try {
    const project = await verifyProjectOwner(req.params.id, req.user._id, res);
    if (!project) return;

    const { name, description } = req.body;
    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;

    const updatedProject = await project.save();
    res.json(updatedProject);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/projects/:id - Delete a project (and its tasks) if owned by user
router.delete("/:id", async (req, res) => {
  try {
    const project = await verifyProjectOwner(req.params.id, req.user._id, res);
    if (!project) return;

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ message: "Project and associated tasks deleted successfully!" });
  } catch (err) {
    res.status(400).json({ message: "Invalid project ID." });
  }
});


// Nested Task Routes under /api/projects/:projectId/tasks


// POST /api/projects/:projectId/tasks - Create a task under an owned project
router.post("/:projectId/tasks", async (req, res) => {
  try {
    const project = await verifyProjectOwner(
      req.params.projectId,
      req.user._id,
      res,
    );
    if (!project) return;

    const { title, description, status } = req.body;
    if (!title) {
      return res.status(400).json({ message: "Task title is required." });
    }

    const task = await Task.create({
      title,
      description,
      status,
      project: project._id,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/projects/:projectId/tasks - Get all tasks for an owned project
router.get("/:projectId/tasks", async (req, res) => {
  try {
    const project = await verifyProjectOwner(
      req.params.projectId,
      req.user._id,
      res,
    );
    if (!project) return;

    const tasks = await Task.find({ project: project._id }).sort({
      createdAt: -1,
    });
    res.json(tasks);
  } catch (err) {
    res.status(400).json({ message: "Invalid project ID." });
  }
});

export default router;
