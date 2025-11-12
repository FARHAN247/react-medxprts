const express = require('express');
const cors = require('cors');
const ExcelJS = require('exceljs');
const bcrypt = require('bcrypt');
const lockfile = require('proper-lockfile');
const fs = require('fs-extra');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const PATH = path.join(__dirname, 'users.xlsx');

// Middleware
app.use(cors());
app.use(express.json());

// Ensure workbook exists with headers
async function ensureWorkbook() {
  if (!await fs.pathExists(PATH)) {
    const wb = new ExcelJS.Workbook();
    const sheet = wb.addWorksheet('users');
    sheet.addRow(['id', 'email', 'password_hash', 'name', 'created_at', 'role','counter']);
    await wb.xlsx.writeFile(PATH);
  }
}

// Get all users from Excel
async function getUsers() {
  await ensureWorkbook();
  
  const release = await lockfile.lock(PATH);
  try {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(PATH);
    const sheet = wb.getWorksheet('users');
    
    const users = [];
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header row
      
      
      const id = row.getCell(1).value?.toString() || '';
      const email = row.getCell(2).value?.toString() || '';
      const password_hash = row.getCell(3).value?.toString() || '';
      const name = row.getCell(4).value?.toString() || '';
      const created_at = row.getCell(5).value?.toString() || '';
      const role = row.getCell(6).value?.toString() || 'user';
      const counter = Number(row.getCell(7).value) || 0; // ✅ fixed

      users.push({ id, email, password_hash, name, createdAt: created_at, role, counter });
      });
    
    
    return users;
  } finally {
    await release();
  }
}

// Add user to Excel
async function addUser({ id, email, password, name = '', role = 'user' }) {
  await ensureWorkbook();

  // Acquire lock to prevent concurrent writes
  const release = await lockfile.lock(PATH);
  try {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(PATH);
    const sheet = wb.getWorksheet('users');

    // Check if user already exists
    let userExists = false;
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header
      const rowEmail = row.getCell(2).value?.toString().toLowerCase();
      if (rowEmail === email.toLowerCase()) {
        userExists = true;
      }
    });

    if (userExists) {
      throw new Error('User with this email already exists');
    }

    const hash = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();
    sheet.addRow([id, email, hash, name || email.split('@')[0], createdAt, role,0]);
    await wb.xlsx.writeFile(PATH);

    return {
      id,
      email,
      name: name || email.split('@')[0],
      createdAt,
      role
    };
  } finally {
    await release();
  }
}

// Find user by email
 // Find user by email (fixed version)
async function findUserByEmail(email) {
  await ensureWorkbook();

  const release = await lockfile.lock(PATH);
  try {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(PATH);
    const sheet = wb.getWorksheet('users');

    let foundUser = null;
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header

      const rowEmail = row.getCell(2).value?.toString().toLowerCase();
      if (rowEmail === email.toLowerCase()) {
        const id = row.getCell(1).value?.toString() || '';
        const emailVal = row.getCell(2).value?.toString() || '';
        const password_hash = row.getCell(3).value?.toString() || '';
        const name = row.getCell(4).value?.toString() || '';
        const created_at = row.getCell(5).value?.toString() || '';
        const role = row.getCell(6).value?.toString() || 'user';
        const counter = Number(row.getCell(7).value) || 0; // ✅ correct cell read

        foundUser = { id, email: emailVal, password_hash, name, createdAt: created_at, role, counter };
      }
    });

    return foundUser;
  } finally {
    await release();
  }
}

// Update user in Excel
async function updateUser(userId, updates) {
  await ensureWorkbook();

  const release = await lockfile.lock(PATH);
  try {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(PATH);
    const sheet = wb.getWorksheet('users');

    let userFound = false;
    let userEmail = null;

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const rowId = row.getCell(1).value?.toString();
      if (rowId === userId) {
        userFound = true;
        userEmail = row.getCell(2).value?.toString();

        if (updates.email !== undefined) row.getCell(2).value = updates.email;
        if (updates.name !== undefined) row.getCell(4).value = updates.name;
        if (updates.role !== undefined) row.getCell(6).value = updates.role;
        if (updates.counter !== undefined) row.getCell(7).value = updates.counter; // ✅ FIXED
      }
    });

    if (!userFound) throw new Error('User not found');

    if (updates.password) {
      const hash = await bcrypt.hash(updates.password, 10);
      sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        const rowId = row.getCell(1).value?.toString();
        if (rowId === userId) row.getCell(3).value = hash;
      });
    }

    await wb.xlsx.writeFile(PATH);
    
    return findUserByEmail(userEmail || updates.email || '');
  } finally {
    await release();
  }
}


// API Routes

// Sign up
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, name = '' } = req.body;

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    // Validate password (minimum 6 characters)
    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    const id = Date.now().toString();
    const user = await addUser({ id, email, password, name });

    res.json({
      success: true,
      message: 'Account created successfully!',
      user: { ...user, password: undefined } // Don't send password back
    });
  } catch (error) {
    if (error.message === 'User with this email already exists') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'An error occurred during signup. Please try again.'
    });
  }
});


        // Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Step 1: Find user by email
    const user = await findUserByEmail(email);
     if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Step 2: Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);
     if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Step 3: Re-fetch to ensure you get the latest counter
    const refreshedUser = await findUserByEmail(email);
    console.log(`✅ Login successful for ${email} — counter: ${refreshedUser.counter}`);

    // Step 4: Send correct response
    res.json({
      success: true,
      message: 'Login successful!',
      user: {
        id: refreshedUser.id,
        email: refreshedUser.email,
        name: refreshedUser.name,
        createdAt: refreshedUser.createdAt,
        role: refreshedUser.role,
        counter: refreshedUser.counter || 0 // ✅ counter from Excel
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred during login. Please try again.'
    });
  }
});


    // Verify password

 


// Get user by ID
app.get('/api/auth/user/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const users = await getUsers();
    const user = users.find(u => u.id === id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        role: user.role,
        counter : user.counter||0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'An error occurred while fetching user'
    });
  }
});

// Update user profile
app.put('/api/auth/user/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updatedUser = await updateUser(id, updates);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        createdAt: updatedUser.createdAt,
        role: updatedUser.role,
        counter: updatedUser.counter
      }
    });
  } catch (error) {
    if (error.message === 'User not found') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'An error occurred while updating profile'
    });
  }
});

// Update user's counter value
app.put('/api/auth/user/:id/counter', async (req, res) => {
  try {
    const { id } = req.params;
    const { counter } = req.body;

    const users = await getUsers();
    const user = users.find(u => u.id === id);

    if (!user) {
       console.log('❌ User not found for ID:', id);
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Update the counter in Excel
    await updateUser(id, { counter });
     console.log(' Counter updated in Excel for user:', user.email);
    res.json({ success: true, message: 'Counter updated', counter });
  } catch (error) {
        console.error('❌ Error updating counter:', error)
    res.status(500).json({ success: false, message: 'Error updating counter' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

