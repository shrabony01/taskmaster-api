import { Router } from "express";
import Task from "../../models/Task.js";
import Project from "../../models/Project.js";
import { authMiddleware } from "../../utils/auth.js";

const router = Router();

// Protect all /api/tasks routes with JWT authentication
router.use(authMiddleware);

// Helper to find task, look up its parent project, and verify user ownership
async function verifyTaskParentOwner(taskId, userId, res) {
  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404).json({ message: "Task not found." });
    return null;
  }

  const parentProject = await Project.findById(task.project);
  if (!parentProject) {
    res.status(404).json({ message: "Parent project not found." });
    return null;
  }

  if (parentProject.user.toString() !== userId) {
    res.status(403).json({
      message:
        "Access denied. You do not own the parent project for this task.",
    });
    return null;
  }

  return task;
}

// PUT /api/tasks/:taskId - Update a single task if user owns its parent project
router.put("/:taskId", async (req, res) => {
  try {
    const task = await verifyTaskParentOwner(
      req.params.taskId,
      req.user._id,
      res,
    );
    if (!task) return;

    const { title, description, status } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;

    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/tasks/:taskId - Delete a single task if user owns its parent project
router.delete("/:taskId", async (req, res) => {
  try {
    const task = await verifyTaskParentOwner(
      req.params.taskId,
      req.user._id,
      res,
    );
    if (!task) return;

    await task.deleteOne();
    res.json({ message: "Task deleted successfully!" });
  } catch (err) {
    res.status(400).json({ message: "Invalid task ID." });
  }
});

export default router;
