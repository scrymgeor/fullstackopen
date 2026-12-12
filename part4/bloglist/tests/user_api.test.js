const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

describe('when there is initially one user in db',() => {
    beforeEach(async () => {
        await User.init()
        await User.deleteMany({})

        const passwordHash = await bcrypt.hash('sekret',10)
        const user = new User({ username: 'root', name: 'Superuser',passwordHash })
        await user.save()
    })

    test ('creation succeeds with a fresh username', async () => {
        const usersAtStart = await helper.usersInDb()

        const newUser = {
            username: 'mluukkai',
            name: 'Matti Luukkainen',
            password: 'password123',
        }

        await api
            .post('/api/users')
            .send(newUser)
            .expect(201)
            .expect('Content-Type', /application\/json/)

        const usersAtEnd = await helper.usersInDb()
        assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)

        const usernames = usersAtEnd.map((u) => u.username)
        assert(usernames.includes(newUser.username))
    })

    test('creation fails with proper statuscode and message if username already taken', async () =>
    {
        const usersAtStart = await helper.usersInDb()

        const newUser = {
            username: 'root',
            name: 'Superuser',
            password: 'password123',
        }

        const result = await api
            .post('/api/users')
            .send(newUser)
            .expect(400)
            .expect('Content-Type', /application\/json/)

        const usersAtEnd =await helper.usersInDb()
        assert(result.body.error.includes('expected `username` to be unique' ))
        assert.strictEqual(usersAtEnd.length, usersAtStart.length)

    })

    test('creation fails if username or password is shorter than 3 chars', async() => {
        const usersAtStart = await helper.usersInDb()

        const shortUsername = {
            username: 'ab',
            name: 'Too Short',
            password: 'validpassword',
        }

        const shortPassword = {
            username: 'validuser',
            name: 'Short Pass',
            password: '12',
        }

        const res1 = await api.post('/api/users').send(shortUsername).expect(400)
        assert(res1.body.error)

        const res2 = await api.post('/api/users').send(shortPassword).expect(400)
        assert(res2.body.error)

        const usersAtEnd = await helper.usersInDb()
        assert.strictEqual(usersAtEnd.length, usersAtStart.length)

    })
})

after( async () => {
    await mongoose.connection.close()
})