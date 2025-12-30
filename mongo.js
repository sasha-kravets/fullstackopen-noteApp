const mongoose = require('mongoose')

// Код цього файлу буде запускатись в командному рядку: node mongo.js password
// process.argv.length - масив аргументів, з якими був запущений Node.js
if (process.argv.length < 3) {
  console.log('give password as argument')
  process.exit(1)
}

// З node mongo.js password беремо третій аргумент
const password = process.argv[2]

const url = `mongodb+srv://skravets:${password}@cluster0.gbdhaqx.mongodb.net/noteApp?retryWrites=true&w=majority&appName=Cluster0`

// Вимикаємо сувору перевірку фільтрів у запитах
mongoose.set('strictQuery', false)

// Підключення до MongoDB. Встановлюємо реальне з'єднання з базою
// { family: 4 } означає: використовувати IPv4
mongoose.connect(url, { family: 4 })

// Опис схеми (кожна нотатка має виглядати так)
const noteScheme = new mongoose.Schema({
  content: String,
  important: Boolean,
})


// * Створення моделі
// Модель - інструмент для роботи з базою (зберігання, пошук, видалення, оновлювання)

// 'Note' - назва моделі.
// Mongoose автоматично створює клекцію 'notes' (автоматично перетворює 'Note' → 'notes')
// Тепер дані зберігаються в колеції notes у MongoDB

// В JavaScript, Note - це клас створений mongoose, який дозволить створювати екземпляри
// Він додє: .save(), .deleteOne(), .toJSON(), _id, валідацію, зв'язок з MongoDB
const Note = mongoose.model('Note', noteScheme)


// // * Створення нового документа на основі моделі
// // - Mongoose перевіряє чи дані співпадають потрібному типу (String, Boolean) відповідно моделі Note
// // - Додаються _id, службові поля
// // - об'єкт знає, що він належить до колекції notes
// // Він ще не збережений в базі, це просто екземпляр модулі Note
// const note = new Note({
//   content: 'Mongoose makes things easy',
//   important: true,
// })


// // * Збереження в базу
// // note.save() - асинхронна операція, яка вставляє документ в MongoDB та повертає проміс
// // .then(result => { ... }) - виконується після успішного збереження, де result - збережений документ (з _id)
// note.save().then(result => {
//   console.log('note saved!')
//   // ! Важливо закрити з'єднання з базою
//   // Інакше Node.js не завершить роботу
//   mongoose.connection.close()
// })


// Note - mongoose Модель, а також JavaScript Клас
// А значить містить методи для оботи зі всією колекцією notes
// .find({}) - {} - фільтр для всіх документів. Повертає все.
// .find({ important: true }) - фільтр для пошуку тільки important.
Note.find({}).then(result => {
  result.forEach(note => {
    console.log(note)
  })
  mongoose.connection.close()
})