const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Conectar ao MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Aumentar limite para 50MB para suportar imagens
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Rotas
app.use('/api/users', require('./routes/users'));
app.use('/api/products', require('./routes/products'));
app.use('/api/licenses', require('./routes/licenses'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/auth', require('./routes/auth'));

// Rota de teste
app.get('/', (req, res) => {
  res.json({ 
    message: 'Vyntra Backend API está funcionando!',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  // Tratar erro de payload muito grande
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ 
      error: 'Arquivo muito grande. Tamanho máximo permitido: 50MB' 
    });
  }
  
  res.status(500).json({ error: 'Algo deu errado!' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/api/dashboard/stats`);
  console.log(`👥 Usuários: http://localhost:${PORT}/api/users`);
  console.log(`📦 Produtos: http://localhost:${PORT}/api/products`);
  console.log(`🔑 Licenças: http://localhost:${PORT}/api/licenses`);
});
