const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true }, // ID do usuário do Discord
    username: { type: String, required: true },
    hwid: { type: String, default: null },
    product: { type: String, required: true },
    expiry: { type: Date, required: true },
    role: { type: String, required: true, default: 'User' }, // Owner, Dev, User
    createdBy: {
      _id: { type: String, required: true },
      username: { type: String, required: true },
    }
  },
  { timestamps: true }
);

// Criar índice composto para userId + product para garantir unicidade
userSchema.index({ userId: 1, product: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);
