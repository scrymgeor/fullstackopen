const bcrypt = require('bcryptjs')
const User = require('../models/user')

const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const helper = require('./test_helper')



const api = supertest(app)

let token = null

beforeEach(async () => {
    await User.deleteMany({})
    await Blog.deleteMany({})

    const passwordHash = await bcrypt.hash('sekret', 10)
    const user = new User({ username: 'testuser', name: 'Test User', passwordHash})
    await user.save()

    const blogsWithUser = helper.initialBlogs.map((blog) => ({
        ...blog,
        user: user._id,
    }))

    await Blog.insertMany(blogsWithUser)

    const loginRes = await api
        .post('/api/login')
        .send({ username: 'testuser', password: 'sekret' })
    token = loginRes.body.token
    console.log('LOGIN:', loginRes.status, 'TOKEN: ', token)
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
            .set('Authorization', `Bearer ${token}`)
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
            .set('Authorization',`Bearer ${token}`)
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
            author: 'Test Author',
            likes: 3,
        }

        await api.post('/api/blogs').set('Authorization',`Bearer ${token}`).send(blogWithoutTitle).expect(400)
        await api.post('/api/blogs').set('Authorization',`Bearer ${token}`).send(blogWithoutUrl).expect(400)

        const blogsAtEnd = await helper.blogsInDb()
        assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

    test('adding a blog fails with 401 Unauthorized if token is not provided', async () => {
        const newBlog = {
            title: 'Unauthorized Blog',
            author: 'Nobody',
            url: 'https://example.com',
        }

        await api
            .post('/api/blogs')
            .send(newBlog)
            .expect(401)

        const blogsAtEnd = await helper.blogsInDb()
        assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })
})

describe('deletion of a blog', () => {
    test('succeeds with status code 204 if id is valid', async () => {
        const blogsAtStart  = await helper.blogsInDb()
        const blogToDelete = blogsAtStart[0]

        await api
            .delete(`/api/blogs/${blogToDelete.id}`)
            .set('Authorization',`Bearer ${token}`)
            .expect(204)

        const blogsAtEnd = await helper.blogsInDb()
        assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length - 1)

        const titles = blogsAtEnd.map((b) => b.title)
        assert(!titles.includes(blogToDelete.title))
    })
})

describe('updating a blog', () => {
    test('succeeds in updating likes of a blog', async () => {
        const blogsAtStart = await helper.blogsInDb()
        const blogToUpdate = blogsAtStart[0]

        const response = await api
            .put(`/api/blogs/${blogToUpdate.id}`)
            .send({likes: 99})
            .expect(200)
            .expect('Content-Type', /application\/json/)
        
        assert.strictEqual(response.body.likes, 99)

        const blogsAtEnd = await helper.blogsInDb()
        const updatedInDb = blogsAtEnd.find((b) => b.id === blogToUpdate.id)
        assert.strictEqual(updatedInDb.likes, 99)
    })
})

after(async () => {
    await mongoose.connection.close()
})

