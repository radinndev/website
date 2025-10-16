const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// GET - Obter informações do sistema
router.get('/system-info', async (req, res) => {
  try {
    // Obter informações do banco de dados
    const dbName = mongoose.connection.db.databaseName;
    const dbHost = mongoose.connection.host;
    const dbPort = mongoose.connection.port;
    
    // Obter informações da webhook
    const webhookUrl = process.env.WEBHOOK_URL || 'https://discord.com/api/webhooks/1425852733008908288/zEgBNefjpsbtRgfYqZyyYclLfvUbn-25rgmKA4iv_MU4HUzZkx985axSWxmgxp9ZoOMO';
    
    // Extrair informações da webhook
    const webhookInfo = extractWebhookInfo(webhookUrl);
    
    // Obter estatísticas do banco
    const stats = await getDatabaseStats();
    
    res.json({
      database: {
        name: dbName,
        host: dbHost,
        port: dbPort,
        status: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
        ...stats
      },
      webhook: {
        url: webhookUrl,
        ...webhookInfo
      },
      server: {
        nodeVersion: process.version,
        platform: process.platform,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage()
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Função para extrair informações da webhook
function extractWebhookInfo(webhookUrl) {
  try {
    const url = new URL(webhookUrl);
    const pathParts = url.pathname.split('/');
    const webhookId = pathParts[pathParts.length - 2];
    const webhookToken = pathParts[pathParts.length - 1];
    
    return {
      id: webhookId,
      token: webhookToken ? `${webhookToken.substring(0, 8)}...` : 'N/A',
      domain: url.hostname,
      protocol: url.protocol
    };
  } catch (error) {
    return {
      id: 'N/A',
      token: 'N/A',
      domain: 'N/A',
      protocol: 'N/A'
    };
  }
}

// Função para obter estatísticas do banco
async function getDatabaseStats() {
  try {
    const db = mongoose.connection.db;
    
    // Contar documentos em cada coleção
    const usersCount = await db.collection('users').countDocuments();
    const productsCount = await db.collection('products').countDocuments();
    const licensesCount = await db.collection('licenses').countDocuments();
    const applicationsCount = await db.collection('applications').countDocuments();
    
    // Obter informações do servidor
    const serverStatus = await db.admin().serverStatus();
    
    return {
      collections: {
        users: usersCount,
        products: productsCount,
        licenses: licensesCount,
        applications: applicationsCount
      },
      server: {
        version: serverStatus.version,
        uptime: serverStatus.uptime,
        connections: serverStatus.connections
      }
    };
  } catch (error) {
    return {
      collections: {
        users: 0,
        products: 0,
        licenses: 0,
        applications: 0
      },
      server: {
        version: 'N/A',
        uptime: 'N/A',
        connections: 'N/A'
      }
    };
  }
}

module.exports = router;
