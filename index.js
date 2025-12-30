require('dotenv').config()
const express = require('express')
const Note = require('./models/note')

const app = express()

const requestLogger = (request, response, next) => {
  console.log('Method:', request.method)
  console.log('Path:  ', request.path)
  console.log('Body:  ', request.body)
  console.log('---')
  next()
}

app.use(requestLogger)
app.use(express.static('dist'))
// JSON парсер має завантажуватись до всіх routes
app.use(express.json())

// Коли прийде HTTP GET-запит на цей шлях ми формуємо відповідь
// Express автоматично ставить статус 200 ОК, Content-Type: text/html та викликає response.end()
app.get('/', (request, response) => {
  response.send('<h1>Hello World!</h1>')
})

app.get('/api/notes', (request, response) => {
  Note.find({}).then(notes => {
    response.json(notes)
  })
})

// * Fetching a single resource
// Ми самостійно повинні створити REST інтерфейс для роботи з ресурсами
// Створюємо маршрут для fetching a single resource:

// Використовуємо `:` для визначення route параметрів
app.get('/api/notes/:id', (request, response, next) => {
  Note.findById(request.params.id)
    .then(note => {
      if (note) {
        response.json(note)
      } else {
        response.status(404).end()
      }
    })
    .catch(error => next(error))
})


app.put('/api/notes/:id', (request, response, next) => {
  const { content, important } = request.body

  Note.findById(request.params.id)
    .then(note => {
      if (!note) {
        response.status(404).end()
      }

      note.content = content
      note.important = important

      // Ланцюжок промісів
      // Оскільки .then(), той що зверху, повинен повертати проміс, або якесь значення
      // Ми використовуємо return, щоб у разі помилки, вона перейшла в catch по ланцюжку
      return note.save().then(updatedNote => {
        response.json(updatedNote)
      })
    })
    // Якщо проміс rejected
    .catch(error => {
      console.log(error)
      // response.status(500).end()  // 500: Internal Server Error

      // У випалках, коли в findById передається значення не у форматі ObjectId:
      // Проміс також буде rejected
      // response.status(400).send({ error: 'malformatted id' })  // 400: Bad Request

      // Використовуємо middleware для опрацювання помилок
      next(error)
    })
})


// * Receiving data
app.post('/api/notes', (request, response, next) => {
  const body = request.body
  
  const note = new Note({
    content: body.content,
    important: body.important || false,
  })
  
  note
    .save()
    .then(savedNote => {
      response.json(savedNote)
    })
    .catch(error => next(error))
})


// * Deleting resources
app.delete('/api/notes/:id', (req, res, next) => {
  Note.findByIdAndDelete(req.params.id)
    .then(result => {
      res.status(204).end()  // 204 - no content (ресурс успішно видалений)
    })
    .catch(error => next(error))
})

// * Middleware
// Middleware - функції, які використовуються для обробки об'єктів request і response
// middleware для опрацювання неіснуючиш routes:
const unnownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

// Зазвичай використовуються перед routes
// Але, якщо route не опрацьовує HTTP запит, можна використати після
// Наприклад middleware для опрацювання неіснуючий endpoints завантажується обов'язково після всіх routes
app.use(unnownEndpoint)

// В Express, middleware з 4 параметрами - error handler middleware (правило)
// коли ми передаємо помилку в next(error), express шукає middleware з 4 параметрами для опрацювання
// Якщо не знаходить - переходить до звичайного (свого) обробника
const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } else if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }

  next(error)
}

// Middleware для обробки помилок має завантажувати останнім
// Всі routes повинні бути зареєстровані до обробника
app.use(errorHandler)

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})