const express = require('express');
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addProjectMembers,
} = require('../controllers/projectController');
const { createTask, getProjectTasks } = require('../controllers/taskController');
const protect = require('../middleware/auth');

const router = express.Router();

// Every project route requires a logged-in user.
router.use(protect);

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProject);
router.patch('/:id', updateProject);
router.delete('/:id', deleteProject);
router.post('/:id/members', addProjectMembers);
router.get('/:id/tasks', getProjectTasks);
router.post('/:id/tasks', createTask);

module.exports = router;
