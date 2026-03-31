const express = require('express');
const Issue = require('../models/Issue');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

const createIssueRecord = async ({ req, imageUrl = '' }) => {
    const {
        title,
        description,
        category,
        image,
        latitude,
        longitude,
        address,
        location,
    } = req.body;

    if (!title || !description || !category || !location || !latitude || !longitude) {
        const error = new Error('Title, description, category, location, latitude, and longitude are required');
        error.status = 400;
        throw error;
    }

    const parsedLatitude = Number(latitude);
    const parsedLongitude = Number(longitude);

    if (Number.isNaN(parsedLatitude) || Number.isNaN(parsedLongitude)) {
        const error = new Error('Latitude and longitude must be valid numbers');
        error.status = 400;
        throw error;
    }

    return Issue.create({
        title,
        description,
        category,
        image: image || imageUrl,
        location: {
            type: 'Point',
            coordinates: [parsedLongitude, parsedLatitude],
            address: address || location,
        },
        reportedBy: req.user._id,
    });
};

const handleIssueCreate = async (req, res, next) => {
    try {
        const imageUrl = req.body.image || '';
        const issue = await createIssueRecord({ req, imageUrl });

        const io = req.app.get('socketio');
        if (io) {
            io.emit('new-issue', issue);
        }

        return res.status(201).json({
            message: 'Issue created successfully',
            imageUrl,
            issue,
        });
    } catch (error) {
        return next(error);
    }
};

router.post(
    '/',
    protect,
    authorize('Citizen'),
    handleIssueCreate
);

// @route   GET /api/issues
// @desc    Get all issues (Filtered)
router.get('/', protect, async (req, res, next) => {
    const { category, status, myIssues, workerTasks } = req.query;
    const query = {};

    if (req.user.role === 'Official' && req.user.department) {
        query.category = req.user.department;
    } else if (category) {
        query.category = category;
    }
    if (status) query.status = status;
    if (myIssues === 'true') query.reportedBy = req.user._id;
    if (workerTasks === 'true') query.assignedTo = req.user._id;

    try {
        const issues = await Issue.find(query)
            .populate('reportedBy', 'name email')
            .populate('assignedTo', 'name email')
            .sort({ priority: -1, createdAt: -1 });

        return res.json(issues);
    } catch (error) {
        return next(error);
    }
});

// @route   POST /api/issues/:id/upvote
// @desc    Upvote an issue
router.post('/:id/upvote', protect, async (req, res, next) => {
    try {
        const issue = await Issue.findById(req.params.id);
        if (!issue) {
            return res.status(404).json({ message: 'Issue not found' });
        }

        if (issue.upvotes.includes(req.user._id)) {
            issue.upvotes = issue.upvotes.filter((id) => id.toString() !== req.user._id.toString());
        } else {
            issue.upvotes.push(req.user._id);
        }

        issue.priority = issue.upvotes.length;
        await issue.save();

        return res.json(issue);
    } catch (error) {
        return next(error);
    }
});

// @route   PUT /api/issues/:id/assign
// @desc    Assign issue to worker (Official only)
router.put('/:id/assign', protect, authorize('Official'), async (req, res, next) => {
    const { workerId } = req.body;

    try {
        const issue = await Issue.findById(req.params.id);
        if (!issue) {
            return res.status(404).json({ message: 'Issue not found' });
        }

        issue.assignedTo = workerId;
        issue.status = 'In Progress';
        await issue.save();

        const io = req.app.get('socketio');
        if (io) {
            io.to(workerId.toString()).emit('task-assigned', issue);
        }

        return res.json(issue);
    } catch (error) {
        return next(error);
    }
});

// @route   PUT /api/issues/:id/complete
// @desc    Mark issue as completed (Worker only)
router.put(
    '/:id/complete',
    protect,
    authorize('Worker'),
    async (req, res, next) => {
        try {
            const issue = await Issue.findById(req.params.id);
            if (!issue) {
                return res.status(404).json({ message: 'Issue not found' });
            }

            issue.status = 'Completed';
            issue.resolutionImage = req.body.resolutionImage || '';
            await issue.save();

            const io = req.app.get('socketio');
            if (io) {
                io.to(issue.reportedBy.toString()).emit('issue-resolved', issue);
            }

            return res.json(issue);
        } catch (error) {
            return next(error);
        }
    }
);

module.exports = router;
