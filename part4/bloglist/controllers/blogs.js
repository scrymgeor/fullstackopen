const blogsRouter = require('express').Router()
const { request } = require('express')
const Blog = require('../models/blog')
const User = require('../models/user')
const middleware = require('../utils/middleware')


blogsRouter.get('/',async (request, response) => {
    const blogs = await Blog.find({}).populate( 'user', { username: 1, name: 1 })
    response.json(blogs)
})

blogsRouter.post('/', middleware.userExtractor, async (request, response, next) => {
    try {
        const body = request.body
        const user = request.user

        const blog = new Blog({
            title: body.title,
            author: body.author,
            url: body.url,
            likes: body.likes,
            user: user? user._id : undefined,
        })

        const savedBlog = await blog.save()
        if ( user) {
            user.blogs = user.blogs.concat(savedBlog._id)
            await user.save()
        }

        response.status(201).json(savedBlog)
        
    } catch (exception) {
        next(exception)
    }
})

blogsRouter.delete('/:id', middleware.userExtractor, async (request, response, next) => {
    try{

        const user = request.user
        const blog = await Blog.findById(request.params.id)

        if(!blog){
            return response.status(404).end()
        }

        if(blog.user.toString() !== user._id.toString()) {
            return response.status(401).json({ error: 'only the creator can delete a blog' })
        }

        await Blog.findByIdAndDelete(request.params.id)
        response.status(204).end()
    }catch(exception){
        next(exception)
    }
})

blogsRouter.put('/:id', async (request, response, next) => {
    try {
        const blog = await Blog.findById(request.params.id)
        if(!blog){
            return response.status(404).end()
        }

        const { title, author, url, likes } = request.body
        if(title !== undefined) blog.title = title
        if(author !== undefined)  blog.author = author
        if( url !== undefined )  blog.url = url
        if( likes !== undefined ) blog.likes = likes

        const updatedBlog = await blog.save()
        response.json(updatedBlog)
    } catch (exception) {
        next(exception)
    }
})

module.exports = blogsRouter