const User = require('../models/User');
const OTP = require('../models/OTP');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const EmailService = require('../services/EmailService');
const { getJwtSecret } = require('../middleware/authMiddleware');
const { checkUsernameAvailability, normalizeUsername } = require('../utils/username');
const { validateStrongPassword, safeEqual } = require('../utils/security');

// Supported international academic email domain suffixes
const ACADEMIC_SUFFIXES = [
  '.edu', '.edu.in', '.ac.in', '.ac.uk', '.ac.jp', '.ac.kr', '.ac.nz', '.ac.za',
  '.edu.au', '.edu.sg', '.edu.cn', '.edu.br', '.edu.mx', '.edu.pk', '.edu.bd',
  '.edu.eg', '.edu.tr', '.edu.ph', '.edu.my', '.edu.vn', '.edu.sa', '.edu.ae',
  '.edu.ng', '.edu.gh', '.edu.ke', '.edu.co', '.edu.ar', '.edu.cl', '.edu.pe',
  '.edu.pl', '.edu.ua', '.edu.ru', '.ac.id', '.ac.th', '.ac.il', '.ac.at',
  '.ac.be', '.ac.ir', '.ac.lk', '.edu.hk', '.edu.tw', '.edu.ca',
];

// Helper to check valid global university domains and extract clean university name
const getUniversityFromEmail = (email) => {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return null;
  const isAcademic =
    ACADEMIC_SUFFIXES.some((suffix) => domain.endsWith(suffix)) ||
    /\.edu\.[a-z]{2}$/.test(domain) ||
    /\.ac\.[a-z]{2}$/.test(domain) ||
    /university|college|institute/.test(domain);
  if (!isAcademic) return null;
  const raw = domain.split('.')[0];
  if (raw.endsWith('university')) {
    const base = raw.slice(0, -'university'.length);
    if (base) {
      return base.charAt(0).toUpperCase() + base.slice(1) + ' University';
    }
  }
  return raw.charAt(0).toUpperCase() + raw.slice(1) + ' University';
};

// Generate 6 digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.requestSignupOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const universityName = getUniversityFromEmail(email);
    if (!universityName) {
      return res.status(400).json({ error: 'Please use a valid university email (.edu, .ac.in)' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Account already exists. Please login.' });
    }

    // Generate and store OTP
    const otp = generateOTP();
    await OTP.deleteMany({ email }); // Remove old OTPs
    await OTP.create({ email, otp });

    // Send branded OTP email
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[AUTH] OTP dispatched for ${email}`);
    }
    try {
      await EmailService.sendOTPEmail(email, otp, 'signup');
    } catch (mailErr) {
      console.error('[AUTH] OTP email failed:', mailErr.message);
      return res.status(503).json({
        error: 'Email service timed out on the server. Please try again shortly or configure RESEND_API_KEY on Render (Render free tier blocks SMTP port 587).',
      });
    }

    res.status(200).json({ message: 'OTP sent to email', university: universityName });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during OTP generation' });
  }
};

// GET /auth/check-username?username=foo&excludeUserId=...
exports.checkUsername = async (req, res) => {
  try {
    const { username, excludeUserId } = req.query;
    if (!username) {
      return res.status(400).json({ error: 'Username query parameter is required' });
    }
    const result = await checkUsernameAvailability(username, excludeUserId || null);
    res.json(result);
  } catch (err) {
    console.error('Error checking username:', err);
    res.status(500).json({ error: 'Server error checking username' });
  }
};

exports.verifyOTPAndSignup = async (req, res) => {
  try {
    const { email, otp, nickname, firstName, lastName, age, gender, password, invitedByHandle, invitedByName, invitedRelation } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP required' });

    // Verify OTP (constant-time comparison against timing attacks)
    const validOtp = await OTP.findOne({ email });
    if (!validOtp || !safeEqual(validOtp.otp, otp)) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    // Ensure username is unique (case-insensitive)
    const availability = await checkUsernameAvailability(nickname);
    if (!availability.available) {
      return res.status(409).json({
        error: availability.reason || 'Username is already taken',
        suggestions: availability.suggestions,
      });
    }

    // Strong password is REQUIRED on signup
    const pwCheck = validateStrongPassword(password);
    if (!pwCheck.valid) {
      return res.status(400).json({ error: pwCheck.error });
    }
    const passwordHash = await bcrypt.hash(String(password), 12);
    const hasPassword = true;

    const universityName = getUniversityFromEmail(email);

    // Optional private invite attribution (relationship tag is stored privately with select:false)
    const cleanRef = invitedByHandle ? String(invitedByHandle).trim().slice(0, 60) : '';
    const cleanRefName = invitedByName ? String(invitedByName).trim().slice(0, 80) : cleanRef;
    const cleanRelation = invitedRelation ? String(invitedRelation).trim().slice(0, 40) : '';
    const privateRelations = cleanRef && cleanRelation
      ? [{ handle: cleanRef, name: cleanRefName, relation: cleanRelation }]
      : [];

    // Create user
    const newUser = await User.create({
      email,
      university: universityName,
      nickname: availability.normalized || normalizeUsername(nickname),
      nicknameLower: availability.normalized || normalizeUsername(nickname),
      firstName,
      lastName,
      age,
      gender,
      passwordHash,
      hasPassword,
      invitedByHandle: cleanRef,
      privateRelations,
      location: { type: 'Point', coordinates: [0, 0] }
    });

    await OTP.deleteMany({ email }); // clear OTP

    // Send Welcome Email asynchronously so signup responds immediately
    EmailService.sendWelcomeEmail(email, firstName || nickname || 'Student').catch((mailErr) => {
      console.error('[AUTH] Welcome email failed (non-blocking):', mailErr.message);
    });

    // Generate JWT
    const token = jwt.sign({ id: newUser._id }, getJwtSecret(), { expiresIn: '30d' });
    
    res.status(201).json({ token, user: newUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during signup' });
  }
};

exports.requestLoginOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found. Please sign up.' });
    }

    const otp = generateOTP();
    await OTP.deleteMany({ email });
    await OTP.create({ email, otp });

    // Send branded Login OTP email
    try {
      await EmailService.sendOTPEmail(email, otp, 'login');
    } catch (mailErr) {
      console.error('[AUTH] Login OTP email failed:', mailErr.message);
      return res.status(503).json({
        error: 'Email service timed out on the server. Sign in with Password instead, or configure RESEND_API_KEY on Render (free tier blocks SMTP port 587).',
      });
    }

    res.status(200).json({ message: 'Login OTP sent' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login request' });
  }
};

exports.verifyLoginOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP required' });

    const validOtp = await OTP.findOne({ email });
    if (!validOtp || !safeEqual(validOtp.otp, otp)) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({ email });
    await OTP.deleteMany({ email });

    // Send Welcome Back Email asynchronously so login responds immediately
    EmailService.sendWelcomeBackEmail(email, user.firstName || user.nickname || 'Student').catch((mailErr) => {
      console.error('[AUTH] Welcome back email failed (non-blocking):', mailErr.message);
    });

    const token = jwt.sign({ id: user._id }, getJwtSecret(), { expiresIn: '30d' });

    res.status(200).json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login verification' });
  }
};

// POST /auth/login/password — login with email or username + password
exports.loginWithPassword = async (req, res) => {
  try {
    const { email, identifier, password } = req.body;
    const lookup = String(identifier || email || '').trim().toLowerCase();
    if (!lookup || !password) {
      return res.status(400).json({ error: 'Email/username and password are required.' });
    }

    const query = lookup.includes('@')
      ? { email: lookup }
      : { nicknameLower: normalizeUsername(lookup) };

    const user = await User.findOne(query).select('+passwordHash');
    if (!user) {
      return res.status(404).json({ error: 'Account not found. Please sign up first.' });
    }
    if (!user.passwordHash) {
      return res.status(400).json({ error: 'No password set for this account yet. Sign in with OTP, then create a password in Profile.' });
    }

    const isMatch = await bcrypt.compare(String(password), user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect password. Try again or use OTP.' });
    }

    const token = jwt.sign({ id: user._id }, getJwtSecret(), { expiresIn: '30d' });
    const safeUser = user.toObject();
    delete safeUser.passwordHash;

    res.status(200).json({ token, user: safeUser });
  } catch (err) {
    console.error('Error during password login:', err);
    res.status(500).json({ error: 'Server error during password login' });
  }
};

// POST /auth/set-password — authenticated user creates or updates password
exports.setPassword = async (req, res) => {
  try {
    const { password } = req.body;
    const pwCheck = validateStrongPassword(password);
    if (!pwCheck.valid) {
      return res.status(400).json({ error: pwCheck.error });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    await User.findByIdAndUpdate(req.user._id, {
      passwordHash,
      hasPassword: true,
    });

    res.status(200).json({ message: 'Password saved! You can now sign in with your password.', hasPassword: true });
  } catch (err) {
    console.error('Error setting password:', err);
    res.status(500).json({ error: 'Server error saving password' });
  }
};
