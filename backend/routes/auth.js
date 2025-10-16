const express = require('express');
const router = express.Router();
const WebsiteUser = require('../models/WebsiteUser');
const jwt = require('jsonwebtoken');
const axios = require('axios');

const webhookUrl = process.env.WEBHOOK_URL || 'https://discord.com/api/webhooks/1425852733008908288/zEgBNefjpsbtRgfYqZyyYclLfvUbn-25rgmKA4iv_MU4HUzZkx985axSWxmgxp9ZoOMO';
const JWT_SECRET = process.env.JWT_SECRET || 'vyntra-secret-key-2024';

// Middleware para verificar token JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token de acesso necessário' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido' });
    }
    req.user = user;
    next();
  });
};

// POST - Registrar novo usuário
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validações básicas
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres' });
    }

    // Verificar se usuário já existe
    const existingUser = await WebsiteUser.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      if (existingUser.username === username) {
        return res.status(400).json({ error: 'Nome de usuário já está em uso' });
      }
      if (existingUser.email === email) {
        return res.status(400).json({ error: 'Email já está em uso' });
      }
    }

    // Criar novo usuário
    const newUser = new WebsiteUser({
      username,
      email,
      password
    });

    await newUser.save();

    // Enviar webhook
    try {
      const embed = {
        color: 0x4B46AF,
        title: `👤 Novo Usuário Registrado`,
        description: `Um novo usuário se registrou no site`,
        fields: [
          { name: '👤 Username', value: username, inline: true },
          { name: '📧 Email', value: email, inline: true },
          { name: '👑 Role', value: 'User', inline: true },
          { name: '⏰ Data', value: new Date().toLocaleString('pt-BR'), inline: true },
        ],
        timestamp: new Date().toISOString(),
        footer: {
          text: 'Sistema de Logs - Vyntra Web'
        }
      };

      await axios.post(webhookUrl, {
        username: 'Vyntra LOGS',
        embeds: [embed],
      });
    } catch (webhookError) {
      console.error('Erro ao enviar webhook:', webhookError);
    }

    res.status(201).json({ 
      message: 'Usuário registrado com sucesso',
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('Erro ao registrar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST - Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username e senha são obrigatórios' });
    }

    // Buscar usuário por username ou email
    const user = await WebsiteUser.findOne({
      $or: [{ username }, { email: username }]
    });

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verificar se a conta está bloqueada
    if (user.isLocked()) {
      return res.status(423).json({ 
        error: 'Conta temporariamente bloqueada devido a muitas tentativas de login' 
      });
    }

    // Verificar senha
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      // Incrementar tentativas de login
      await user.incLoginAttempts();
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Resetar tentativas de login e atualizar último login
    await user.updateLastLogin();

    // Gerar token JWT
    const token = jwt.sign(
      { 
        userId: user._id, 
        username: user.username, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Enviar webhook de login
    try {
      const embed = {
        color: 0x4B46AF,
        title: `🔐 Usuário Logado`,
        description: `Um usuário fez login no site`,
        fields: [
          { name: '👤 Username', value: user.username, inline: true },
          { name: '📧 Email', value: user.email, inline: true },
          { name: '👑 Role', value: user.role, inline: true },
          { name: '⏰ Data', value: new Date().toLocaleString('pt-BR'), inline: true },
        ],
        timestamp: new Date().toISOString(),
        footer: {
          text: 'Sistema de Logs - Vyntra Web'
        }
      };

      await axios.post(webhookUrl, {
        username: 'Vyntra LOGS',
        embeds: [embed],
      });
    } catch (webhookError) {
      console.error('Erro ao enviar webhook:', webhookError);
    }

    res.json({
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET - Verificar token (middleware)
router.get('/verify', authenticateToken, (req, res) => {
  res.json({ 
    valid: true, 
    user: req.user 
  });
});

// GET - Perfil do usuário
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await WebsiteUser.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    });
  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT - Atualizar perfil
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { username, email } = req.body;
    const userId = req.user.userId;

    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;

    // Verificar se username/email já existe em outro usuário
    if (username || email) {
      const existingUser = await WebsiteUser.findOne({
        _id: { $ne: userId },
        $or: [
          ...(username ? [{ username }] : []),
          ...(email ? [{ email }] : [])
        ]
      });

      if (existingUser) {
        if (existingUser.username === username) {
          return res.status(400).json({ error: 'Nome de usuário já está em uso' });
        }
        if (existingUser.email === email) {
          return res.status(400).json({ error: 'Email já está em uso' });
        }
      }
    }

    const user = await WebsiteUser.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    );

    res.json({
      message: 'Perfil atualizado com sucesso',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT - Alterar senha
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.userId;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Senha atual e nova senha são obrigatórias' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres' });
    }

    // Buscar usuário
    const user = await WebsiteUser.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // Verificar senha atual
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ error: 'Senha atual incorreta' });
    }

    // Atualizar senha
    user.password = newPassword;
    await user.save();

    // Enviar webhook
    try {
      const embed = {
        color: 0x4B46AF,
        title: `🔐 Senha Alterada`,
        description: `Um usuário alterou sua senha`,
        fields: [
          { name: '👤 Username', value: user.username, inline: true },
          { name: '📧 Email', value: user.email, inline: true },
          { name: '⏰ Data', value: new Date().toLocaleString('pt-BR'), inline: true },
        ],
        timestamp: new Date().toISOString(),
        footer: {
          text: 'Sistema de Logs - Vyntra Web'
        }
      };

      await axios.post(webhookUrl, {
        username: 'Vyntra LOGS',
        embeds: [embed],
      });
    } catch (webhookError) {
      console.error('Erro ao enviar webhook:', webhookError);
    }

    res.json({
      message: 'Senha alterada com sucesso. Faça login novamente.',
      logoutRequired: true
    });

  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET - Listar usuários (apenas admin)
router.get('/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const users = await WebsiteUser.find({}, 'username email role isActive lastLogin createdAt')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
