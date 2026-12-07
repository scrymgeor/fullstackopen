
import { useState, useEffect, useRef} from 'react'
import personService from './services/persons'
import Notification from './components/Notifications'



const App = () => {

  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)
  const timeoutRef = useRef(null)

  useEffect(() => {
    personService.getAll().then(initialPersons => {
      setPersons(initialPersons)
    })
  }, [])

  const showNotification = (message, type = 'success') => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)

    }
    setNotification({ message, type })
    timeoutRef.current = setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const addPerson = (event) => {
    event.preventDefault()

    const existingPerson = persons.find(
      p => p.name.toLowerCase() === newName.trim().toLowerCase()
    )

    if (existingPerson) {
      const ok = window.confirm(
        `${existingPerson.name} is already added to phonebook, replace the old number with a new one?`
      )
      if (!ok) {
        return
      }
      const changedPerson = {...existingPerson, number: newNumber }
      personService
        .update(existingPerson.id, changedPerson)
        .then(returnedPerson =>{
          setPersons(
            persons.map( p=> (p.id !== existingPerson.id ? p: returnedPerson))

          )
          setNewName('')
          setNewNumber('')
          showNotification(`Updated ${returnedPerson.name}'s number`,'success')
        })
        .catch((error) => {
          if(error.response && error.response.status === 404){
            showNotification(
              `Information of ${existingPerson.name} has already been removed from the server`,
              'error'
            )
            setPersons(persons.filter((p) => p.id !== existingPerson.id ))
          }else{
            showNotification(error.response.data.error, 'error')
          }
          
        })
    
    return
  }

    const personObject = { 
      name :  newName.trim(),
      number : newNumber
    }

    personService.create(personObject).then(returnedPerson => {
      setPersons(persons.concat(returnedPerson))
      setNewName('')
      setNewNumber('')
      showNotification(`Added ${returnedPerson.name}`,'success')
    })
    .catch((error) => {
      showNotification( error.response.data.error, 'error') 
    })

  }

  const deletePerson = (id, name ) =>{
    if (!window.confirm(`Delete ${name}?`)) return

    personService
      .remove(id)
      .then(() => {
        setPersons(persons.filter((p) => p.id !== id))
        showNotification(`Deleted ${name}`,'success')
      })
      .catch(() => {
        showNotification(
          `Information of ${name} has already been removed from server`,
          'error'
        )
        setPersons(persons.filter((p) => p.id !== id))
      })

    
  }


  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
  }

  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification notification={notification} />
      <div>
        filter shown with{' '}
        <input value={filter} onChange={handleFilterChange} />
      </div>

      <form onSubmit={addPerson}>
        <div>
          name: <input value={newName} onChange={handleNameChange} />
        </div>
        <div>
          number: <input value={newNumber} onChange={handleNumberChange} />
        </div>
        <div>
          <button type="submit">add</button>
        </div>
      </form>

      <h2>Numbers</h2>
      {personsToShow.map((person) => (
        <div key={person.id}>{person.name} {person.number}{' '}
         <button onClick={() => deletePerson(person.id, person.name)}>
          delete
         </button>
        </div>
      ))}

    </div>
  )

}

export default App