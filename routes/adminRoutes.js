
const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { rateLimit } = require('express-rate-limit')

const Admin = require('../models/Admin')
const Contact = require('../models/Contact')
const authMiddleware = require('../middleware/authMiddleware')

// Login Rate Limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // Maximum 5 attempts
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.',
  },
})

// Admin Login (Rate Limited)
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    })

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const isMatch = await bcrypt.compare(password, admin.password)

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    return res.status(200).json({
      success: true,
      message: 'Admin login successful!',
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    })
  } catch (error) {
    console.error('Admin Login Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again.',
    })
  }
})

// Get All Customer Enquiries (Protected)
router.get('/enquiries', authMiddleware, async (req, res) => {
  try {
    const enquiries = await Contact.find().sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      total: enquiries.length,
      data: enquiries,
    })
  } catch (error) {
    console.error('Fetch Enquiries Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch enquiries.',
    })
  }
})

// Delete Customer Enquiry (Protected)
router.delete('/enquiries/:id', authMiddleware, async (req, res) => {
  try {
    const deletedEnquiry = await Contact.findByIdAndDelete(req.params.id)

    if (!deletedEnquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Enquiry deleted successfully.',
    })
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid enquiry ID.',
    })
  }
})

module.exports = router
