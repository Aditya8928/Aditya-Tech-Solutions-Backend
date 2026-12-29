
const express = require('express')
const router = express.Router()

const Contact = require('../models/Contact')

// POST - Save Contact Form Data
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, service, message } = req.body || {}

    // Check required fields and data types
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof phone !== 'string' ||
      typeof message !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid contact details.',
      })
    }

    // Trim and normalize input
    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()
    const cleanPhone = phone.replace(/[\s-]/g, '').trim()
    const cleanMessage = message.trim()

    const cleanService =
      typeof service === 'string' ? service.trim() : ''

    // Required field validation
    if (!cleanName || !cleanEmail || !cleanPhone || !cleanMessage) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields.',
      })
    }

    // Name validation
    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 80 characters.',
      })
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (cleanEmail.length > 254 || !emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      })
    }

    // Indian mobile number validation
    const normalizedPhone = cleanPhone.replace(/^\+91/, '')

    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit Indian mobile number.',
      })
    }

    // Message validation
    if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Message must be between 10 and 2000 characters.',
      })
    }

    // Service validation
    if (cleanService.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Service name is too long.',
      })
    }

    // Save validated data in MongoDB
    const newContact = await Contact.create({
      name: cleanName,
      email: cleanEmail,
      phone: normalizedPhone,
      service: cleanService,
      message: cleanMessage,
    })

    return res.status(201).json({
      success: true,
      message: 'Your message has been submitted successfully!',
      data: newContact,
    })
  } catch (error) {
    console.error('Contact API Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.',
    })
  }
})

module.exports = router
