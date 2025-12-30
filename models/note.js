const mongoose = require('mongoose')

mongoose.set('strictQuery', false)

const url = process.env.MONGODB_URI
// const url = `mongodb+srv://skravets:${password}@cluster0.gbdhaqx.mongodb.net/noteApp?retryWrites=true&w=majority&appName=Cluster0`

mongoose.connect(url, { family: 4 })
  .then(result => {
    console.log('connected to MongoDB')
  })
  .catch(error => {
    console.log('error connecting to MongoDB:', error.message)
  })

const noteSchema = new mongoose.Schema({
  content: {
    type: String,
    minLength: 5,
    requied: true
  },
  important: Boolean,
})

// З БД дані приходять з зайвими для фронтенду даними (_id, __v)
// Відформатуємо його в такий вигляд: { "id": , "content": , "important": }
// Для цього змінимо поведінку схеми `noteShema` використавши метод set для 'toString'
noteSchema.set('toJSON', {
  // transform - функція перехоплювач. Викликається перед тим, як об'єкт стане JSON
  // document - оригінальний mongoose-документ (запис в колекції). Його не можна змінювати напряму.
  // returnedObject - звичайний JS-об'єкт (копія документа). Саме він піде клієнту. Його і будемо змінювати.
  transform: (document, returnedObject) => {
    // Створюємо нову властивість "id" замість "_id". 
    returnedObject.id = returnedObject._id.toString()
    // Видаляємо зайве
    delete returnedObject._id
    delete returnedObject.__v
  }
})

module.exports = mongoose.model('Note', noteSchema)