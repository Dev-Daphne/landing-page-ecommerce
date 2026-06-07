const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;
let mongoConnected = false;

async function connectMongo() {
  try {
    if (!MONGODB_URI) {
      console.warn('⚠️ MONGODB_URI não definido. Rodando em modo local.');
      mongoConnected = false;
      return;
    }

    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB conectado!');
    mongoConnected = true;

    global.User = require('./src/models/User');
    global.Product = require('./src/models/Product');
    global.Order = require('./src/models/Order');

    // Init admin if no admin exists
    const adminCount = await global.User.countDocuments({ role: 'admin' });
    if (adminCount === 0) {
      const hashed = await bcrypt.hash('admin123', 10);
      await new global.User({
        name: 'Admin',
        email: 'admin@perfumes.com',
        password: hashed,
        role: 'admin'
      }).save();
      console.log('👑 Admin criado: admin@perfumes.com / admin123');
    }
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    mongoConnected = false;
  }
}
connectMongo();

app.use(cors());
app.use(express.json());
app.use(bodyParser.json({ limit: '10mb' }));

// Serve static frontend
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Local products fallback
let localProducts = [];
const dataPath = path.join(__dirname, 'data', 'products.json');
try {
  const data = fs.readFileSync(dataPath, 'utf8');
  localProducts = JSON.parse(data);
  console.log(`✅ Carregados ${localProducts.length} produtos locais`);
} catch (err) {
  console.log('⚠️ Arquivo products.json não encontrado. Sem fallback local.');
}

const JWT_SECRET = process.env.JWT_SECRET || 'perfumesStoreSecret2024';

function verifyToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token não fornecido' });

  jwt.verify(token, JWT_SECRET, async (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Token inválido' });

    if (mongoConnected) {
      try {
        const user = await global.User.findById(decoded.id).select('-password');
        req.user = user;
      } catch {
        return res.status(403).json({ error: 'Usuário não encontrado' });
      }
    } else {
      req.user = decoded;
    }
    next();
  });
}

function verifyAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Admin required' });
  next();
}

// Public Products GET (filtered)
app.get('/api/products', async (req, res) => {
  try {
    const { category, search, maxPrice } = req.query;

    if (mongoConnected) {
      let query = {};
      if (search) query.name = { $regex: search, $options: 'i' };
      if (category) query.category = category;
      if (maxPrice) query.price = { $lte: parseFloat(maxPrice) };
      const products = await global.Product.find(query);
      return res.json(products);
    }

    let filtered = [...localProducts];
    if (search) filtered = filtered.filter(p => (p.name || '').toLowerCase().includes(search.toLowerCase()));
    if (category) filtered = filtered.filter(p => p.category === category);
    if (maxPrice) filtered = filtered.filter(p => Number(p.price) <= parseFloat(maxPrice));
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin create product (works with MongoDB)
app.post('/api/admin/products', verifyToken, verifyAdmin, upload.single('image'), async (req, res) => {
  if (!mongoConnected) return res.status(503).json({ error: 'MongoDB required' });

  try {
    const newProduct = new global.Product({
      name: req.body.name,
      price: parseFloat(req.body.price),
      category: req.body.category,
      description: req.body.description,
      image: req.file ? `/uploads/${req.file.filename}` : '',
      user: req.user.id
    });
    await newProduct.save();
    res.json({ success: true, product: newProduct });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Local fallback endpoints (for development)
app.post('/api/products', upload.single('image'), async (req, res) => {
  try {
    const { name, price, category, description } = req.body;

    if (!name || price === undefined || !category) {
      return res.status(400).json({ success: false, error: 'Campos obrigatórios: name, price, category' });
    }

    const image = req.file ? `/uploads/${req.file.filename}` : '';
    const newProduct = {
      id: Date.now(),
      name,
      price: parseFloat(price),
      category,
      description: description || '',
      image
    };

    localProducts.push(newProduct);
    try {
      fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
      fs.writeFileSync(dataPath, JSON.stringify(localProducts, null, 2));
    } catch {}

    res.json({ success: true, product: newProduct });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});

