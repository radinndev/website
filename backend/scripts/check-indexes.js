const mongoose = require('mongoose');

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

// Verificar índices
const checkIndexes = async () => {
  try {
    console.log('🔍 Verificando índices da coleção users...');
    
    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');
    
    const indexes = await usersCollection.indexes();
    console.log('📋 Índices atuais:');
    indexes.forEach(index => {
      console.log(`- ${index.name}: ${JSON.stringify(index.key)}`);
    });
    
    // Verificar se ainda há índices problemáticos
    const problematicIndexes = indexes.filter(index => 
      index.name.includes('email') && index.name !== '_id_'
    );
    
    if (problematicIndexes.length === 0) {
      console.log('✅ Nenhum índice problemático encontrado!');
    } else {
      console.log('⚠️ Índices problemáticos encontrados:', problematicIndexes);
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar índices:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
  }
};

// Executar
const run = async () => {
  await connectDB();
  await checkIndexes();
};

run();
