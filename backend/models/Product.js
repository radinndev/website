const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // Nome único do produto
  version: { type: String, required: true }, // Versão do produto
  isEnabled: { type: Boolean, default: true }, // Status do produto: ativo/desativado
  imageUrl: { type: String, default: null }, // URL da imagem do produto (base64 ou URL)
  downloadUrl: { type: String, default: null }, // Link de download do produto
  tutorialUrl: { type: String, default: 'https://streamable.com/' }, // Link do tutorial
  createdAt: { type: Date, default: Date.now }, // Data de criação do registro
  updatedAt: { type: Date, default: Date.now } // Data da última atualização
});

module.exports = mongoose.model('Product', productSchema);
