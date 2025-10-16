const mongoose = require('mongoose');
require('dotenv').config();

// Conectar ao MongoDB
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URL || 'mongodb+srv://quanthy:36761829@cluster0.3sfosr5.mongodb.net/Auth';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB conectado com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao conectar MongoDB:', error);
    process.exit(1);
  }
};

// Função para remover o índice problemático
const fixEmailIndex = async () => {
  try {
    console.log('🔍 Verificando índices da coleção users...');
    
    // Obter a coleção users
    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');
    
    // Listar todos os índices
    const indexes = await usersCollection.indexes();
    console.log('📋 Índices atuais:', JSON.stringify(indexes, null, 2));
    
    // Procurar pelo índice email_1
    const emailIndex = indexes.find(index => index.name === 'email_1');
    
    if (emailIndex) {
      console.log('🗑️ Removendo índice email_1...');
      await usersCollection.dropIndex('email_1');
      console.log('✅ Índice email_1 removido com sucesso!');
    } else {
      console.log('ℹ️ Índice email_1 não encontrado');
    }
    
    // Verificar se há outros índices problemáticos
    const problematicIndexes = indexes.filter(index => 
      index.name.includes('email') && index.name !== '_id_'
    );
    
    if (problematicIndexes.length > 0) {
      console.log('⚠️ Encontrados outros índices relacionados ao email:', problematicIndexes);
      for (const index of problematicIndexes) {
        console.log(`🗑️ Removendo índice ${index.name}...`);
        await usersCollection.dropIndex(index.name);
        console.log(`✅ Índice ${index.name} removido!`);
      }
    }
    
    // Listar índices finais
    const finalIndexes = await usersCollection.indexes();
    console.log('📋 Índices finais:', JSON.stringify(finalIndexes, null, 2));
    
    console.log('🎉 Correção concluída com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao corrigir índices:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
  }
};

// Executar o script
const run = async () => {
  await connectDB();
  await fixEmailIndex();
};

run();
