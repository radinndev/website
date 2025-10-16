const mongoose = require('mongoose');

const licenseSchema = new mongoose.Schema(
  {
    key: { 
      type: String, 
      required: true, 
      unique: true,
      index: true 
    },
    product: { 
      type: String, 
      required: true 
    },
    expiry: { 
      type: Date, 
      required: true 
    },
    // Campos do usuário (vêm padrão null quando license é criada)
    username: { 
      type: String, 
      default: null 
    },
    password: { 
      type: String, 
      default: null 
    },
    hwid: { 
      type: String, 
      default: null 
    },
    role: { 
      type: String, 
      default: 'User' 
    },
    // Controle de uso
    isUsed: { 
      type: Boolean, 
      default: false 
    },
    createdBy: {
      _id: { type: String, required: true },
      username: { type: String, required: true }
    }
  },
  { timestamps: true }
);

// Índice para busca por key e product
licenseSchema.index({ key: 1, product: 1 });

module.exports = mongoose.model('License', licenseSchema);
