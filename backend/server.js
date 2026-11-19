import 'dotenv/config'
import app from './src/app.js'

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Serveur PelkaStudy lancé sur le port ${PORT}`)
})
