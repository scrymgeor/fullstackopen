const express = require('express')
const app = express()
app.use(express.json())

let persons = [
    { id: '1', name: 'Arto Hellas', number: '040-123456' },
    { id: '2', name: 'Ada Lovelace', number: '39-44-5323523'},
    { id: '3', name: 'Dan Abramov', number: '12-43-234345'},
    { id: '4', name: 'Mary Poppins', number: '39-23-6423122'}
]


//fetching notes
app.get('/api/persons', (request, response) => {
    response.json(persons)
})

//fetching dates and no of notes
app.get('/info',(request, response) => {
    const currentTime = new Date()
    response.send(`
        <p>Phonebook has info for ${persons.length} people</p>
        <p>${currentTime}</p>
        `)
})

//Fetching a single person
app.get('/api/persons/:id',(request, response) => {
    const id = request.params.id
    const person = persons.find( p => p.id === id )

    if (person) {
        response.json(person)
    } else{
        response.status(404).end()
    }
})


//delete an entry
app.delete('/api/persons/:id',(request, repsonse) => {
    const id = request.params.id
    persons = persons.filter( p => p.id !== id )

    response.status(204).end()
})

app.post('/api/persons', (request, response) => {
    const body = request.body
    //to chekc if name/number is missing
    if (!body.name || !body.number) {
        return response.status(400).json({
            error: 'name or number is missing'
        })
    }
    //to check if name already exists
    const nameExists = persons.some(p => p.anme === body.name)
    if(nameExists) { 
        return response.status(400).json({
            error: 'name must be unique'
        })
    }

    //to create a new entry with a random string ID
    const person = {
        id: String(Math.floor(Math.random() * 1000000)),
        name: body.name,
        number: body.number
    }

    persons = persons.concat(person)
    response.json(person)
})

const PORT = 3001
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
