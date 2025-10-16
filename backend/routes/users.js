const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const moment = require('moment');
const axios = require('axios');

const webhookUrl = process.env.WEBHOOK_URL || 'https://discord.com/api/webhooks/1425852733008908288/zEgBNefjpsbtRgfYqZyyYclLfvUbn-25rgmKA4iv_MU4HUzZkx985axSWxmgxp9ZoOMO';

// GET - Buscar todos os usuários
router.get('/', async (req, res) => {
  try {
    const users = await User.find().populate('product');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Buscar usuário por ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Criar novo usuário
router.post('/', async (req, res) => {
  try {
    const { userId, username, product, expiry, role = 'User', createdBy } = req.body;

    // Verificar se o produto existe
    const findProduct = await Product.findOne({ name: product });
    if (!findProduct) {
      return res.status(400).json({ error: `Produto "${product}" não encontrado` });
    }

    // Verificar se o usuário já está registrado para este produto
    const existingUser = await User.findOne({ userId: userId, product: product });
    if (existingUser) {
      return res.status(400).json({ error: `Usuário já está registrado para o produto "${product}"` });
    }

    let expiryDate;
    if (expiry === "1week") {
      expiryDate = moment().add(7, 'day').toDate();
    } else if (expiry === "1month") {
      expiryDate = moment().add(30, 'day').toDate();
    } else if (expiry === "3month") {
      expiryDate = moment().add(90, 'day').toDate();
    } else if (expiry === "permanent") {
      expiryDate = new Date('9999-12-31T00:00:59.999+00:00');
    } else {
      return res.status(400).json({ error: 'Opção de expiração inválida' });
    }

    const newUser = new User({
      userId,
      username,
      product,
      expiry: expiryDate,
      role,
      createdBy
    });

    await newUser.save();

    // Enviar webhook
    try {
      const embed = {
        color: 0x4B46AF,
        title: `👤 Usuário Adicionado`,
        description: `Um novo usuário foi adicionado ao sistema`,
        fields: [
          { name: '👤 Administrador', value: `${createdBy.username} (${createdBy._id})`, inline: true },
          { name: '👥 Usuário Adicionado', value: `${username} (${userId})`, inline: true },
          { name: '📦 Produto', value: product, inline: true },
          { name: '👑 Role', value: role, inline: true },
          { name: '📅 Expiração', value: expiry === 'permanent' ? 'Permanente' : expiry, inline: true },
          { name: '📅 Data de Expiração', value: expiry === 'permanent' ? 'Permanente' : moment(expiryDate).format('DD/MM/YYYY HH:mm'), inline: true },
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

    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT - Atualizar usuário
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH - Reset HWID do usuário
router.patch('/:id/reset-hwid', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    const oldHwid = user.hwid;
    user.hwid = null;
    await user.save();

    // Enviar webhook
    try {
      const embed = {
        color: 0x4B46AF,
        title: `🔄 HWID Resetado`,
        description: `O HWID de um usuário foi resetado no sistema`,
        fields: [
          { name: '👤 Administrador', value: `Admin (Web)`, inline: true },
          { name: '👥 Usuário Afetado', value: `${user.username} (${user.userId})`, inline: true },
          { name: '📦 Produto', value: user.product, inline: true },
          { name: '💻 HWID Anterior', value: oldHwid || 'Nenhum', inline: true },
          { name: '💻 Novo HWID', value: 'Resetado', inline: true },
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

    res.json({ message: 'HWID resetado com sucesso', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Remover usuário
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    await User.findByIdAndDelete(req.params.id);

    // Enviar webhook
    try {
      const embed = {
        color: 0x4B46AF,
        title: `🗑️ Usuário Removido`,
        description: `Um usuário foi removido do sistema`,
        fields: [
          { name: '👥 Usuário Removido', value: `${user.username} (${user.userId})`, inline: true },
          { name: '📦 Produto', value: user.product, inline: true },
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

    res.json({ message: 'Usuário removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Verificar índices da coleção
router.get('/indexes', async (req, res) => {
  try {
    const indexes = await User.collection.getIndexes();
    res.json(indexes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Remover índice problemático
router.delete('/indexes/email', async (req, res) => {
  try {
    await User.collection.dropIndex('email_1');
    res.json({ message: 'Índice email removido com sucesso' });
  } catch (error) {
    if (error.code === 27) {
      res.json({ message: 'Índice email não existe' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// GET - Estatísticas dos usuários
router.get('/stats/count', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ 
      expiry: { $gt: new Date() } 
    });
    
    res.json({
      totalUsers,
      activeUsers
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;