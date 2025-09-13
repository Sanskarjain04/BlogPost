import express from 'express'
import connectDB from './dbConfig.js'
import Post from './models/post.models.js'
import Comment from './models/comment.models.js'

const app = express();

connectDB();

app.use(express.json());

app.post('/posts', async (req, res) => {
    try {
        const { title, content } = req.body;
        
        if (!title || !content) {
            return res.status(400).json({ error: 'Title and content are required' });
        }
        
        const post = new Post({ title, content });
        await post.save();
        
        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/posts', async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/posts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;
        
        const post = await Post.findByIdAndUpdate(
            id,
            { title, content },
            { new: true, runValidators: true }
        );
        
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        res.json(post);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /posts/:id: Remove a post and all its comments
app.delete('/posts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const post = await Post.findByIdAndDelete(id);
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        // Delete all comments associated with this post
        await Comment.deleteMany({ postId: id });
        
        res.json({ message: 'Post and associated comments deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /posts/:id/comments: Add a comment to a post
app.post('/posts/:id/comments', async (req, res) => {
    try {
        const { id } = req.params;
        const { author, text } = req.body;
        
        if (!author || !text) {
            return res.status(400).json({ error: 'Author and text are required' });
        }
        
        // Check if post exists
        const post = await Post.findById(id);
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        const comment = new Comment({
            postId: id,
            author,
            text
        });
        
        await comment.save();
        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /posts/:id/comments: List comments for a post
app.get('/posts/:id/comments', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Check if post exists
        const post = await Post.findById(id);
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        const comments = await Comment.find({ postId: id }).sort({ createdAt: -1 });
        res.json(comments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /comments/:id: Delete a specific comment
app.delete('/comments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const comment = await Comment.findByIdAndDelete(id);
        if (!comment) {
            return res.status(404).json({ error: 'Comment not found' });
        }
        
        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});