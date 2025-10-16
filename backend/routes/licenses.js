const express = require('express');
const router = express.Router();
const License = require('../models/License');
const Product = require('../models/Product');
const moment = require('moment');
const axios = require('axios');

const webhookUrl = process.env.WEBHOOK_URL || 'https://discord.com/api/webhooks/1425852733008908288/zEgBNefjpsbtRgfYqZyyYclLfvUbn-25rgmKA4iv_MU4HUzZkx985axSWxmgxp9ZoOMO';

// Função para gerar chave de licença
function generateLicenseKey(expiryText) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let randomString = '';
  // Gerar 5 caracteres aleatórios
  for (let i = 0; i < 5; i++) {
    randomString += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Formato: VYNTRA-TEMPODELOGIN-RANDOMSTRING
  return `VYNTRA-${expiryText}-${randomString}`;
}

// GET - Buscar todas as licenças
router.get('/', async (req, res) => {
  try {
    const licenses = await License.find().sort({ createdAt: -1 });
    res.json(licenses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Buscar licença por ID
router.get('/:id', async (req, res) => {
  try {
    const license = await License.findById(req.params.id);
    if (!license) {
      return res.status(404).json({ error: 'Licença não encontrada' });
    }
    res.json(license);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Gerar novas licenças
router.post('/generate', async (req, res) => {
  try {
    const { product, expiry, quantity = 1, role = 'User', createdBy } = req.body;

    // Verificar se o produto existe
    const findProduct = await Product.findOne({ name: product });
    if (!findProduct) {
      return res.status(400).json({ error: `Produto "${product}" não encontrado` });
    }

    // Verificar se o produto está ativo
    if (!findProduct.isEnabled) {
      return res.status(400).json({ error: `Produto "${product}" está desativado` });
    }

    // Converter tempo de expiração
    let expiryDate, expiryText;
    switch (expiry) {
      case '1day':
        expiryDate = moment().add(1, 'days').toDate();
        expiryText = '1DAY';
        break;
      case '1week':
        expiryDate = moment().add(7, 'days').toDate();
        expiryText = '1WEEK';
        break;
      case '1month':
        expiryDate = moment().add(30, 'days').toDate();
        expiryText = '1MONTH';
        break;
      case '3month':
        expiryDate = moment().add(90, 'days').toDate();
        expiryText = '3MONTH';
        break;
      case 'permanent':
        expiryDate = new Date('9999-12-31T00:00:59.999+00:00');
        expiryText = 'PERMANENT';
        break;
      default:
        return res.status(400).json({ error: 'Formato de expiração inválido' });
    }

    const generatedLicenses = [];

    // Gerar as licenças
    for (let i = 0; i < quantity; i++) {
      const key = generateLicenseKey(expiryText);
      const license = new License({
        key: key,
        product: product,
        expiry: expiryDate,
        role: role,
        isUsed: false,
        createdBy
      });
      
      await license.save();
      generatedLicenses.push(license);
    }

    // Enviar webhook
    try {
      const embed = {
        color: 0x4B46AF,
        title: `🔑 License Keys Geradas`,
        description: `Novas chaves de licença foram geradas`,
        fields: [
          { name: '📦 Produto', value: product, inline: true },
          { name: '⏰ Expiração', value: expiryText, inline: true },
          { name: '👑 Role', value: role, inline: true },
          { name: '🔢 Quantidade', value: quantity.toString(), inline: true },
          { name: '👤 Criado por', value: `${createdBy.username} (${createdBy._id})`, inline: true },
        ],
        timestamp: new Date().toISOString(),
        footer: {
          text: 'Sistema de Logs - Vyntra Web'
        }
      };

      // Adicionar as keys (máximo 10 por embed)
      const keysToShow = generatedLicenses.slice(0, 10);
      const keysText = keysToShow.map((license, index) => `${index + 1}. \`${license.key}\``).join('\n');
      embed.fields.push({ name: '🔑 Keys Geradas', value: keysText, inline: false });

      if (generatedLicenses.length > 10) {
        embed.footer.text += ` ... e mais ${generatedLicenses.length - 10} keys`;
      }

      await axios.post(webhookUrl, {
        username: 'Vyntra LOGS',
        embeds: [embed],
      });
    } catch (webhookError) {
      console.error('Erro ao enviar webhook:', webhookError);
    }

    res.status(201).json({
      message: `${quantity} licenças geradas com sucesso`,
      licenses: generatedLicenses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT - Atualizar licença
router.put('/:id', async (req, res) => {
  try {
    const license = await License.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!license) {
      return res.status(404).json({ error: 'Licença não encontrada' });
    }
    res.json(license);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Remover licença
router.delete('/:id', async (req, res) => {
  try {
  const license = await License.findById(req.params.id);
  if (!license) {
    return res.status(404).json({ error: 'Licença não encontrada' });
  }

  await License.findByIdAndDelete(req.params.id);

  // Enviar webhook
  try {
    const embed = {
      color: 0x4B46AF,
      title: `🗑️ Licença Removida`,
      description: `Uma licença foi removida do sistema`,
      fields: [
        { name: '🔑 Licença', value: license.key, inline: true },
        { name: '📦 Produto', value: license.product, inline: true },
        { name: '👑 Role', value: license.role, inline: true },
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

  res.json({ message: 'Licença removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Estatísticas das licenças
router.get('/stats/count', async (req, res) => {
  try {
    const totalLicenses = await License.countDocuments();
    const usedLicenses = await License.countDocuments({ isUsed: true });
    const unusedLicenses = await License.countDocuments({ isUsed: false });
    const expiredLicenses = await License.countDocuments({ 
      expiry: { $lt: new Date() } 
    });
    
    res.json({
      totalLicenses,
      usedLicenses,
      unusedLicenses,
      expiredLicenses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
