const StudyPost = require('../models/StudyPost');

// @desc    Get all study posts
// @route   GET /api/study-posts
// @access  Private
const getStudyPosts = async (req, res) => {
    try {
        const posts = await StudyPost.find()
            .populate('user', 'username level badges')
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a study post
// @route   POST /api/study-posts
// @access  Private
const createStudyPost = async (req, res) => {
    const { title, content, category } = req.body;

    try {
        const post = new StudyPost({
            user: req.user._id,
            title,
            content,
            category
        });

        const createdPost = await post.save();
        res.status(201).json(createdPost);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a comment
// @route   POST /api/study-posts/:id/comment
// @access  Private
const addComment = async (req, res) => {
    const { text } = req.body;

    try {
        const post = await StudyPost.findById(req.params.id);

        if (post) {
            const comment = {
                user: req.user._id,
                text,
            };

            post.comments.push(comment);
            await post.save();
            res.status(201).json(post.comments);
        } else {
            res.status(404).json({ message: 'Post not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getStudyPosts, createStudyPost, addComment };
