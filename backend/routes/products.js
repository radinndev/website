const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const axios = require('axios');

const webhookUrl = process.env.WEBHOOK_URL || 'https://discord.com/api/webhooks/1425852733008908288/zEgBNefjpsbtRgfYqZyyYclLfvUbn-25rgmKA4iv_MU4HUzZkx985axSWxmgxp9ZoOMO';

// GET - Buscar todos os produtos
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Buscar produto por ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Criar novo produto
router.post('/', async (req, res) => {
  try {
    const { name, version, downloadUrl, tutorialUrl, imageUrl } = req.body;

    // Verificar se o produto já existe
    const existingProduct = await Product.findOne({ name });
    if (existingProduct) {
      return res.status(400).json({ error: `Produto "${name}" já existe` });
    }

    const newProduct = new Product({
      name,
      version,
      downloadUrl,
      tutorialUrl,
      imageUrl
    });

    await newProduct.save();

    // Enviar webhook
    try {
      const embed = {
        color: 0x4B46AF,
        title: `🆕 Produto Criado`,
        description: `Um novo produto foi adicionado ao sistema`,
        fields: [
          { name: '📦 Produto', value: name, inline: true },
          { name: '🔢 Versão', value: version, inline: true },
          ...(imageUrl ? [{ name: '🖼️ Imagem', value: 'Incluída', inline: true }] : []),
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

    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT - Atualizar produto
router.put('/:id', async (req, res) => {
  try {
    const { name, version, isEnabled, imageUrl } = req.body;
    
    // Verificar se o nome já existe em outro produto
    if (name) {
      const existingProduct = await Product.findOne({ 
        name: name, 
        _id: { $ne: req.params.id } 
      });
      if (existingProduct) {
        return res.status(400).json({ error: `Produto com nome "${name}" já existe` });
      }
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id, 
      { 
        ...(name && { name }),
        ...(version && { version }),
        ...(isEnabled !== undefined && { isEnabled }),
        ...(imageUrl && { imageUrl }),
        updatedAt: new Date() 
      }, 
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    // Enviar webhook se houve mudanças significativas
    if (name || version || imageUrl) {
      try {
        const embed = {
          color: 0x4B46AF,
          title: `✏️ Produto Editado`,
          description: `Um produto foi editado no sistema`,
          fields: [
            { name: '📦 Produto', value: product.name, inline: true },
            { name: '🔢 Versão', value: product.version, inline: true },
            { name: '📊 Status', value: product.isEnabled ? 'Ativado' : 'Desativado', inline: true },
            ...(imageUrl ? [{ name: '🖼️ Imagem', value: 'Atualizada', inline: true }] : []),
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
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Remover produto
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    await Product.findByIdAndDelete(req.params.id);

    // Enviar webhook
    try {
      const embed = {
        color: 0x4B46AF,
        title: `🗑️ Produto Removido`,
        description: `Um produto foi removido do sistema`,
        fields: [
          { name: '📦 Produto', value: product.name, inline: true },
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

    res.json({ message: 'Produto removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH - Toggle status do produto (ativar/desativar)
router.patch('/:id/toggle', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    product.isEnabled = !product.isEnabled;
    product.updatedAt = new Date();
    await product.save();

    // Enviar webhook
    try {
      const embed = {
        color: 0x4B46AF,
        title: `🔄 Status do Produto Alterado`,
        description: `O status de um produto foi modificado`,
        fields: [
          { name: '📦 Produto', value: product.name, inline: true },
          { name: '📊 Novo Status', value: product.isEnabled ? 'Ativado' : 'Desativado', inline: true },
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

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Estatísticas dos produtos
router.get('/stats/count', async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isEnabled: true });
    
    res.json({
      totalProducts,
      activeProducts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
