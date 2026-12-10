const mongoose = require('mongoose');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { notifyUsers } = require('../utils/notify');

// Fields safe to expose for related users.
const USER_PUBLIC_FIELDS = 'name email';

const projectPopulation = [
  { path: 'owner', select: USER_PUBLIC_FIELDS },
  { path: 'members', select: USER_PUBLIC_FIELDS },
];

const populateProjectQuery = (query) =>
  query.populate(projectPopulation);

const populateProjectDoc = (doc) => doc.populate(projectPopulation);

const idOf = (value) => String(value?._id ?? value);

const isOwner = (project, userId) => idOf(project.owner) === String(userId);

// Members are stored as ObjectIds, but may be populated on read.
const isMember = (project, userId) =>
  isOwner(project, userId) ||
  (project.members || []).some((member) => idOf(member) === String(userId));

// Accepts a single id or an array of ids and returns unique string ids.
const parseMemberIds = (value) => {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return [...new Set(list.map(String))];
};

const validateMemberIds = async (ids, res) => {
  const invalid = ids.filter((id) => !mongoose.isValidObjectId(id));
  if (invalid.length) {
    res.status(400);
    throw new Error(`Invalid member id: ${invalid.join(', ')}`);
  }

  const existing = await User.countDocuments({ _id: { $in: ids } });
  if (existing !== ids.length) {
    res.status(400);
    throw new Error('One or more selected members do not exist');
  }
};

const isValidDate = (value) =>
  value !== undefined &&
  value !== null &&
  value !== '' &&
  !Number.isNaN(new Date(value).getTime());

const assertDateRange = (startDate, deadline, res) => {
  if (isValidDate(startDate) && isValidDate(deadline) && new Date(deadline) < new Date(startDate)) {
    res.status(400);
    throw new Error('Deadline must be on or after the start date');
  }
};

// Notifies the members who were newly added to a project.
const notifyMembersAdded = async (project, memberIds, actor) => {
  await notifyUsers(memberIds, {
    actor: actor._id,
    type: 'project_member_added',
    title: 'Added to a project',
    message: `${actor.name} added you to "${project.name}".`,
    project: project._id,
  });
};

// Loads a project the requester can see, or responds 404.
const findAccessibleProject = async (id, userId, { lean = false } = {}) => {
  if (!mongoose.isValidObjectId(id)) return null;

  let query = Project.findById(id);
  if (lean) query = query.lean();
  const project = await query;
  if (!project || !isMember(project, userId)) return null;
  return project;
};

// @desc   Create a project
// @route  POST /api/projects
// @access Private
const createProject = asyncHandler(async (req, res) => {
  const { name, description, status, priority, startDate, deadline, tone, icon, members } = req.body;

  if (!name || !String(name).trim()) {
    res.status(400);
    throw new Error('Project name is required');
  }

  assertDateRange(startDate, deadline, res);

  // The owner is implicitly a member, so don't store them twice.
  const memberIds = parseMemberIds(members).filter(
    (id) => id !== String(req.user._id)
  );
  if (memberIds.length) await validateMemberIds(memberIds, res);

  const project = await Project.create({
    name: String(name).trim(),
    description,
    status,
    priority,
    startDate: startDate || null,
    deadline: deadline || null,
    tone,
    icon,
    owner: req.user._id,
    members: memberIds,
  });

  await populateProjectDoc(project);

  if (memberIds.length) {
    // Do not block the response on notification side effects.
    notifyMembersAdded(project, memberIds, req.user).catch((err) => {
      console.error('Unable to notify project members:', err.message);
    });
  }

  res.status(201).json({ success: true, data: project });
});

// @desc   Get all projects the user owns or belongs to
// @route  GET /api/projects
// @access Private
const getProjects = asyncHandler(async (req, res) => {
  const filter = {
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  };
  if (req.query.status) filter.status = req.query.status;

  const projects = await populateProjectQuery(
    Project.find(filter)
      .sort({ updatedAt: -1 })
      .lean()
  );

  res.json({ success: true, count: projects.length, data: projects });
});

// @desc   Get a single project
// @route  GET /api/projects/:id
// @access Private (owner or member)
const getProject = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404);
    throw new Error('Project not found');
  }

  const project = await populateProjectQuery(Project.findById(req.params.id).lean());
  if (!project || !isMember(project, req.user._id)) {
    res.status(404);
    throw new Error('Project not found');
  }

  res.json({ success: true, data: project });
});

// @desc   Update a project
// @route  PATCH /api/projects/:id
// @access Private (owner only)
const updateProject = asyncHandler(async (req, res) => {
  const project = await findAccessibleProject(req.params.id, req.user._id);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }
  if (!isOwner(project, req.user._id)) {
    res.status(403);
    throw new Error('Only the project owner can update this project');
  }

  const editable = ['name', 'description', 'status', 'priority', 'tone', 'icon'];
  for (const field of editable) {
    if (req.body[field] !== undefined) project[field] = req.body[field];
  }

  // Dates may arrive as "" from empty date inputs.
  for (const field of ['startDate', 'deadline']) {
    if (req.body[field] !== undefined) project[field] = req.body[field] || null;
  }

  assertDateRange(project.startDate, project.deadline, res);

  let addedMemberIds = [];
  if (req.body.members !== undefined) {
    const previousMembers = new Set(project.members.map((member) => idOf(member)));
    const memberIds = parseMemberIds(req.body.members).filter(
      (id) => id !== idOf(project.owner)
    );
    await validateMemberIds(memberIds, res);
    project.members = memberIds;
    addedMemberIds = memberIds.filter((id) => !previousMembers.has(String(id)));
  }

  await project.save();
  if (addedMemberIds.length) {
    notifyMembersAdded(project, addedMemberIds, req.user).catch((err) => {
      console.error('Unable to notify project members:', err.message);
    });
  }
  await populateProjectDoc(project);

  res.json({ success: true, data: project });
});

// @desc   Delete a project and its tasks
// @route  DELETE /api/projects/:id
// @access Private (owner only)
const deleteProject = asyncHandler(async (req, res) => {
  const project = await findAccessibleProject(req.params.id, req.user._id);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }
  if (!isOwner(project, req.user._id)) {
    res.status(403);
    throw new Error('Only the project owner can delete this project');
  }

  // Tasks cannot exist without their project, so clean them up.
  await Task.deleteMany({ project: project._id });
  await project.deleteOne();

  res.json({
    success: true,
    message: 'Project deleted',
    data: { id: String(project._id) },
  });
});

// @desc   Add members to a project
// @route  POST /api/projects/:id/members
// @access Private (owner only)
const addProjectMembers = asyncHandler(async (req, res) => {
  const project = await findAccessibleProject(req.params.id, req.user._id);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }
  if (!isOwner(project, req.user._id)) {
    res.status(403);
    throw new Error('Only the project owner can add members');
  }

  const raw = req.body.members ?? req.body.userIds ?? req.body.userId;
  const memberIds = parseMemberIds(raw).filter(
    (id) => id !== idOf(project.owner)
  );
  if (!memberIds.length) {
    res.status(400);
    throw new Error('Provide at least one member id in "members"');
  }

  await validateMemberIds(memberIds, res);

  const previousMembers = new Set(project.members.map((member) => idOf(member)));

  // $addToSet ignores members who are already on the project.
  await Project.findByIdAndUpdate(
    project._id,
    { $addToSet: { members: { $each: memberIds } } },
    { new: false, runValidators: true }
  );

  const addedMemberIds = memberIds.filter((id) => !previousMembers.has(String(id)));
  if (addedMemberIds.length) {
    notifyMembersAdded(project, addedMemberIds, req.user).catch((err) => {
      console.error('Unable to notify project members:', err.message);
    });
  }

  const populated = await populateProjectQuery(Project.findById(project._id).lean());

  res.json({ success: true, data: populated });
});

module.exports = {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addProjectMembers,
};
