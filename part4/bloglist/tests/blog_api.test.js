const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const helper = require('./test_helper')


const api = supertest(app)

beforeEach(async () => {
    await Blog.deleteMany({})
    await Blog.insertMany(helper.initialBlogs)
})

describe('when there are initially some blogs saved',() => {
    test('blogs are as json and correct amount', async () => {
        const response = await api
            .get('/api/blogs')
            .expect(200)
            .expect('Content-Type',/application\/json/)

        assert.strictEqual(response.body.length, helper.initialBlogs.length)
    })

    test('unique identifier property of blog posts is named id', async () => {
        const response = await api.get('/api/blogs')
        const blog = response.body[0]

        assert.ok(blog.id)
        assert.strictEqual(blog._id, undefined)
    })
})

describe('addition of a new blog', () => {
    test('a valid blog can be added',async() => {
        const newBlog = {
            title: 'Async/await simplifies making async calls',
            author: 'Full Stack Open',
            url: 'https://fullstackopen.com/',
            likes: 10,
        }

        await api
            .post('/api/blogs')
            .send(newBlog)
            .expect(201)
            .expect('Content-Type',/application\/json/)

        const blogsAtEnd = await helper.blogsInDb()
        assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

        const titles = blogsAtEnd.map((b) => b.title)
        assert(titles.includes('Async/await simplifies making async calls'))
    })

    test('if likes property is missing, it defaults to 0', async () => {
        const newBlog = {
            title: 'Blog without likes',
            author: 'Test Author',
            url: 'https://example.com/no-likes',
        }

        const response = await api
            .post('/api/blogs')
            .send(newBlog)
            .expect(201)
            .expect('Content-Type', /application\/json/)

        assert.strictEqual(response.body.likes, 0)
    })

    test('blog without or url falls with status 400', async () => {
        const blogWithoutTitle = {
            author: 'Test Author',
            url: 'https://example.com',
            likes: 3,
        }

        const blogWithoutUrl = {
            title: 'Missing URL Blog',
            authot: 'Test Author',
            likes: 3,
        }

        await api.post('/api/blogs').send(blogWithoutTitle).expect(400)
        await api.post('/api/blogs').send(blogWithoutUrl).expect(400)

        const blogsAtEnd = await helper.blogsInDb()
        assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })
})



after(async () => {
    await mongoose.connection.close()
})

