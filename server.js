import express from 'express'
import path from 'path'

const app = express()

app.use(express.static(path.join(import.meta.dirname, 'dist')))

app.get('/', (req, res) => {
    res.sendFile(path.join(import.meta.dirname, 'dist', 'index.html'))
})

app.get('/register', (req, res) => {
    res.sendFile(path.join(import.meta.dirname, 'dist', 'register.html'))
})

app.listen(3000, () => console.log('Server running'))