
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const app = express()

// Allowed Frontend Origins
const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL,
].filter(Boolean)

// CORS Security
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without browser Origin (e.g. Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error('Not allowed by CORS'))
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// Middleware
app.use(express.json())

// Routes
const contactRoutes = require('./routes/contactRoutes')
const adminRoutes = require('./routes/adminRoutes')

// Test API
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Aditya_Tech Solutions Backend!',
  })
})

// Contact API
app.use('/api/contact', contactRoutes)

// Admin API
app.use('/api/admin', adminRoutes)

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected Successfully!')

    const PORT = process.env.PORT || 5000

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.error('MongoDB Connection Failed:', error.message)
  })
