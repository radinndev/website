const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const License = require('../models/License');

// GET - Estatísticas gerais do dashboard
router.get('/stats', async (req, res) => {
  try {
    // Contar usuários
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ 
      expiry: { $gt: new Date() } 
    });

    // Contar produtos
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isEnabled: true });

    // Contar licenças
    const totalLicenses = await License.countDocuments();
    const usedLicenses = await License.countDocuments({ isUsed: true });
    const unusedLicenses = await License.countDocuments({ isUsed: false });

    // Buscar usuários recentes
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('username product role expiry createdAt');

    // Buscar produtos
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .select('name version isEnabled createdAt');

    // Buscar licenças recentes
    const recentLicenses = await License.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('key product role isUsed expiry createdAt');

    res.json({
      stats: {
        totalUsers,
        activeUsers,
        totalProducts,
        activeProducts,
        totalLicenses,
        usedLicenses,
        unusedLicenses
      },
      recentUsers,
      products,
      recentLicenses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Dados para os cards do dashboard
router.get('/cards', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalLicenses = await License.countDocuments();
    const totalProducts = await Product.countDocuments();
    const activeLicenses = await License.countDocuments({ isUsed: false });

    res.json({
      totalUsers,
      totalLicenses,
      totalProducts,
      activeLicenses,
      apiVersion: "1.0.0"
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
