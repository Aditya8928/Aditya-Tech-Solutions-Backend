
require('dotenv').config()

const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Admin = require('../models/Admin')

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    console.log('MongoDB Connected!')

    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Please configure admin details in .env')
    }

    const existingAdmin = await Admin.findOne({
      email: ADMIN_EMAIL,
    })

    if (existingAdmin) {
      console.log('Admin account already exists!')
      return
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12)

    await Admin.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: 'admin',
    })

    console.log('Admin Account Created Successfully!')
  } catch (error) {
    console.error('Admin Creation Error:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

createAdmin()
