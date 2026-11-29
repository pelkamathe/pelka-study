
import express from 'express'
import cors from 'cors'

import audioRoutes from './routes/audio.routes.js'
import documentRoutes from './routes/document.routes.js'

const app = express()

const originesAutorisees = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
]

app.use(
  cors({
    origin: originesAutorisees,
    credentials: true,
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API PelkaStudy opérationnelle',
    status: 'OK',
  })
})

app.use('/api/audio', audioRoutes)
app.use('/api/documents', documentRoutes)

export default app

