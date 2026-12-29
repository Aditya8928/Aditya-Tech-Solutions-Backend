
const jwt = require('jsonwebtoken')

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    // Check Authorization Header
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Please login first.',
      })
    }

    // Extract Token
    const token = authHeader.slice(7).trim()

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      })
    }

    // Check JWT Secret
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing in environment variables.')

      return res.status(500).json({
        success: false,
        message: 'Authentication service unavailable.',
      })
    }

    // Verify Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    })

    // Validate Admin Details
    if (
      !decoded.id ||
      decoded.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required.',
      })
    }

    // Store Authenticated Admin
    req.admin = {
      id: decoded.id,
      role: decoded.role,
    }

    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please login again.',
    })
  }
}

module.exports = authMiddleware
