const mongoose = require('mongoose');
const Task = require('../models/Task');
const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');
const { notifyUsers } = require('../utils/notify');

// Fields safe to expose for related users.
const USER_PUBLIC_FIELDS = 'name email';
const PROJECT_PUBLIC_FIELDS = 'name status owner members dueDate deadline';

const TASK_STATUSES = ['To Do', 'In Progress', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const taskPopulation = [
  { path: 'project', select: PROJECT_PUBLIC_FIELDS },
  { path: 'owner', select: USER_PUBLIC_FIELDS },
  { path: 'assignee', select: USER_PUBLIC_FIELDS },
];

const populateTaskQuery = (query) => query.populate(taskPopulation);
const populateTaskDoc = (doc) => doc.populate(taskPopulation);

const idOf = (value) => String(value?._id ?? value);

const isValidId = (value) => Boolean(value) && mongoose.isValidObjectId(value);

const isProjectOwner = (project, userId) => idOf(project.owner) === String(userId);

const isProjectMember = (project, userId) =>
  isProjectOwner(project, userId) ||
  (project.members || []).some((member) => idOf(member) === String(userId));

// Projects the user can see (owns or belongs to).
const visibleProjectIds = async (userId) => {
  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  })
    .select('_id')
    .lean();
  return projects.map((project) => project._id);
};

const parseDueDate = (value, res) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    res.status(400);
    throw new Error('A valid due date is required');
  }
  return date;
};

// An assignee must already have access to the project.
const resolveAssignee = (value, project, res) => {
  if (value === undefined || value === null || value === '') return null;

  if (!isValidId(value)) {
    res.status(400);
    throw new Error('Invalid assignee id');
  }
  if (!isProjectMember(project, value)) {
    res.status(400);
    throw new Error('Assignee must be the project owner or a member');
  }

  return value;
};

const notifyTaskAssigned = (task, project, actor) =>
  notifyUsers([task.assignee], {
    actor: actor._id,
    type: 'task_assigned',
    title: 'New task assigned',
    message: `${actor.name} assigned you "${task.title}" in ${project.name}.`,
    project: project._id,
    task: task._id,
  });

const notifyTaskStatusChanged = (task, project, previousStatus, actor) =>
  notifyUsers([task.owner, task.assignee], {
    actor: actor._id,
    type: 'task_status_changed',
    title: 'Task status updated',
    message: `${actor.name} changed "${task.title}" from ${previousStatus} to ${task.status} in ${project.name}.`,
    project: project._id,
    task: task._id,
  });

const applyStatus = (task, status) => {
  if (!TASK_STATUSES.includes(status)) {
    return false;
  }
  if (status === 'Completed' && task.status !== 'Completed') {
    task.completedAt = new Date();
  }
  if (status !== 'Completed') {
    task.completedAt = null;
  }
  task.status = status;
  return true;
};

// Loads a task the requester can see and reports what they may do with it.
const loadTaskForUser = async (taskId, userId, res) => {
  if (!isValidId(taskId)) {
    res.status(400);
    throw new Error('Invalid task id');
  }

  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const project = await Project.findById(task.project);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const isAssignee = idOf(task.assignee) === String(userId);
  if (!isProjectMember(project, userId) && !isAssignee) {
    res.status(404);
    throw new Error('Task not found');
  }

  return {
    task,
    project,
    canManage: isProjectOwner(project, userId) || idOf(task.owner) === String(userId),
    isAssignee,
  };
};

// @desc   Create a task inside a project
// @route  POST /api/tasks
// @route  POST /api/projects/:id/tasks
// @access Private (project owner or member)
const createTask = asyncHandler(async (req, res) => {
  const projectRef = req.params.projectId || req.params.id || req.body.project;
  const projectId = idOf(projectRef);

  if (!isValidId(projectId)) {
    res.status(400);
    throw new Error('A valid project id is required');
  }

  const project = await Project.findById(projectId);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }
  if (!isProjectMember(project, req.user._id)) {
    res.status(403);
    throw new Error('You do not have access to this project');
  }

  const { title, description, priority, status } = req.body;

  if (!title || !String(title).trim()) {
    res.status(400);
    throw new Error('Task title is required');
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    res.status(400);
    throw new Error(`Priority must be one of: ${PRIORITIES.join(', ')}`);
  }
  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${TASK_STATUSES.join(', ')}`);
  }

  const dueDate = parseDueDate(req.body.dueDate, res);
  const assignee = resolveAssignee(
    req.body.assignee ?? req.body.assigneeId,
    project,
    res
  );

  const task = await Task.create({
    title: String(title).trim(),
    description,
    project: project._id,
    owner: req.user._id,
    assignee,
    priority,
    status,
    dueDate,
    completedAt: status === 'Completed' ? new Date() : null,
  });

  if (task.assignee) {
    notifyTaskAssigned(task, project, req.user).catch((err) => {
      console.error('Unable to notify task assignee:', err.message);
    });
  }

  await populateTaskDoc(task);

  res.status(201).json({ success: true, data: task });
});

// @desc   Get tasks (by project, by assignee, or everything the user can see)
// @route  GET /api/tasks?project=<id>&assignee=me|<id>&mine=true&status=<status>&priority=<priority>
// @route  GET /api/projects/:id/tasks
// @access Private
const listTasks = async (req, res, query) => {
  const { project, assignedTo, assignee, status, priority, mine } = query;
  const onlyMine = mine === true || mine === 'true' || mine === '1';
  const filter = {};

  if (status) {
    if (!TASK_STATUSES.includes(status)) {
      res.status(400);
      throw new Error(`Status must be one of: ${TASK_STATUSES.join(', ')}`);
    }
    filter.status = status;
  }

  if (priority) {
    if (!PRIORITIES.includes(priority)) {
      res.status(400);
      throw new Error(`Priority must be one of: ${PRIORITIES.join(', ')}`);
    }
    filter.priority = priority;
  }

  if (project) {
    if (!isValidId(project)) {
      res.status(400);
      throw new Error('Invalid project id');
    }
    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      res.status(404);
      throw new Error('Project not found');
    }
    if (!isProjectMember(projectDoc, req.user._id)) {
      res.status(403);
      throw new Error('You do not have access to this project');
    }
    filter.project = projectDoc._id;
  }

  const assigneeQuery = assignedTo ?? assignee;
  if (assigneeQuery !== undefined && assigneeQuery !== '') {
    const assigneeId =
      assigneeQuery === 'me' || assigneeQuery === 'current'
        ? req.user._id
        : assigneeQuery;

    if (!isValidId(assigneeId)) {
      res.status(400);
      throw new Error('Invalid assignee id');
    }

    filter.assignee = assigneeId;

    // Someone else's tasks: only within projects the requester can see.
    if (String(assigneeId) !== String(req.user._id) && !project) {
      filter.project = { $in: await visibleProjectIds(req.user._id) };
    }
  } else if (onlyMine) {
    // "My tasks" = tasks assigned to me or created by me, even when the task
    // has been assigned to another project member.
    filter.$or = [{ assignee: req.user._id }, { owner: req.user._id }];
  } else if (!project) {
    filter.$or = [
      { project: { $in: await visibleProjectIds(req.user._id) } },
      { assignee: req.user._id },
    ];
  }

  const tasks = await populateTaskQuery(
    Task.find(filter)
      .sort({ dueDate: 1, createdAt: -1 })
      .lean()
  );

  res.json({ success: true, count: tasks.length, data: tasks });
};

const getTasks = asyncHandler((req, res) => listTasks(req, res, req.query));

// @desc   Get all tasks for a project
// @route  GET /api/projects/:id/tasks
// @access Private (project owner or member)
const getProjectTasks = asyncHandler((req, res) =>
  listTasks(req, res, { ...req.query, project: req.params.id })
);

// @desc   Get a single task
// @route  GET /api/tasks/:id
// @access Private (project member or assignee)
const getTask = asyncHandler(async (req, res) => {
  const { task } = await loadTaskForUser(req.params.id, req.user._id, res);
  const populated = await populateTaskQuery(Task.findById(task._id).lean());

  res.json({ success: true, data: populated });
});

// @desc   Update a task (status, priority, due date, assignee, details)
// @route  PATCH /api/tasks/:id
// @access Private (project owner / task creator; assignee may change status)
const updateTask = asyncHandler(async (req, res) => {
  const { task, project, canManage, isAssignee } = await loadTaskForUser(
    req.params.id,
    req.user._id,
    res
  );

  if (!canManage && !isAssignee) {
    res.status(403);
    throw new Error('You cannot update this task');
  }

  // Assignees get a narrow permission: status only.
  if (!canManage) {
    const attempted = Object.keys(req.body).filter((field) => field !== 'status');
    if (attempted.length) {
      res.status(403);
      throw new Error('Assignees can only update the task status');
    }
  }

  const previousStatus = task.status;
  const previousAssignee = task.assignee ? idOf(task.assignee) : null;
  const { title, description, priority, dueDate } = req.body;

  if (title !== undefined) {
    if (!String(title).trim()) {
      res.status(400);
      throw new Error('Task title cannot be empty');
    }
    task.title = String(title).trim();
  }
  if (description !== undefined) task.description = description;

  if (priority !== undefined) {
    if (!PRIORITIES.includes(priority)) {
      res.status(400);
      throw new Error(`Priority must be one of: ${PRIORITIES.join(', ')}`);
    }
    task.priority = priority;
  }

  if (dueDate !== undefined) {
    task.dueDate = parseDueDate(dueDate, res);
  }

  if (req.body.status !== undefined) {
    if (!applyStatus(task, req.body.status)) {
      res.status(400);
      throw new Error(`Status must be one of: ${TASK_STATUSES.join(', ')}`);
    }
  }

  if (canManage && (req.body.assignee !== undefined || req.body.assigneeId !== undefined)) {
    task.assignee = resolveAssignee(
      req.body.assignee ?? req.body.assigneeId,
      project,
      res
    );
  }

  await task.save();

  const currentAssignee = task.assignee ? idOf(task.assignee) : null;
  if (currentAssignee && currentAssignee !== previousAssignee) {
    notifyTaskAssigned(task, project, req.user).catch((err) => {
      console.error('Unable to notify task assignee:', err.message);
    });
  }
  if (task.status !== previousStatus) {
    notifyTaskStatusChanged(task, project, previousStatus, req.user).catch((err) => {
      console.error('Unable to notify task status change:', err.message);
    });
  }

  await populateTaskDoc(task);

  res.json({ success: true, data: task });
});

// @desc   Update only a task status
// @route  PATCH /api/tasks/:id/status
// @access Private (project owner, task creator, or assignee)
const updateTaskStatus = asyncHandler(async (req, res) => {
  const { task, project, canManage, isAssignee } = await loadTaskForUser(
    req.params.id,
    req.user._id,
    res
  );

  if (!canManage && !isAssignee) {
    res.status(403);
    throw new Error('You cannot update this task');
  }

  const previousStatus = task.status;

  if (!applyStatus(task, req.body.status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${TASK_STATUSES.join(', ')}`);
  }

  await task.save();

  if (task.status !== previousStatus) {
    notifyTaskStatusChanged(task, project, previousStatus, req.user).catch((err) => {
      console.error('Unable to notify task status change:', err.message);
    });
  }

  await populateTaskDoc(task);

  res.json({ success: true, data: task });
});

// @desc   Delete a task
// @route  DELETE /api/tasks/:id
// @access Private (project owner or task creator)
const deleteTask = asyncHandler(async (req, res) => {
  const { task, canManage } = await loadTaskForUser(
    req.params.id,
    req.user._id,
    res
  );

  if (!canManage) {
    res.status(403);
    throw new Error('Only the project owner or task creator can delete this task');
  }

  await task.deleteOne();

  res.json({
    success: true,
    message: 'Task deleted',
    data: { id: String(task._id) },
  });
});

module.exports = {
  createTask,
  getTasks,
  getProjectTasks,
  getTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
