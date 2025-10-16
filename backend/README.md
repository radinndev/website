# Vyntra Backend

Backend completo para o sistema Vyntra com integração ao MongoDB e webhooks do Discord.

## 🚀 Configuração

### 1. Instalar Dependências

```bash
cd backend
npm install
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na pasta `backend` com as seguintes variáveis:

```env
MONGODB_URL=mongodb+srv://quanthy:36761829@cluster0.3sfosr5.mongodb.net/Auth
WEBHOOK_URL=https://discord.com/api/webhooks/1425852733008908288/zEgBNefjpsbtRgfYqZyyYclLfvUbn-25rgmKA4iv_MU4HUzZkx985axSWxmgxp9ZoOMO
PORT=3001
```

### 3. Executar o Servidor

```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

O servidor estará rodando em `http://localhost:3001`

## 📊 API Endpoints

### Dashboard
- `GET /api/dashboard/stats` - Estatísticas gerais
- `GET /api/dashboard/cards` - Dados para os cards do dashboard

### Usuários
- `GET /api/users` - Listar todos os usuários
- `GET /api/users/:id` - Buscar usuário por ID
- `POST /api/users` - Criar novo usuário
- `PUT /api/users/:id` - Atualizar usuário
- `DELETE /api/users/:id` - Remover usuário
- `GET /api/users/stats/count` - Estatísticas de usuários

### Produtos
- `GET /api/products` - Listar todos os produtos
- `GET /api/products/:id` - Buscar produto por ID
- `POST /api/products` - Criar novo produto
- `PUT /api/products/:id` - Atualizar produto
- `DELETE /api/products/:id` - Remover produto
- `PATCH /api/products/:id/toggle` - Ativar/desativar produto
- `GET /api/products/stats/count` - Estatísticas de produtos

### Licenças
- `GET /api/licenses` - Listar todas as licenças
- `GET /api/licenses/:id` - Buscar licença por ID
- `POST /api/licenses/generate` - Gerar novas licenças
- `PUT /api/licenses/:id` - Atualizar licença
- `DELETE /api/licenses/:id` - Remover licença
- `GET /api/licenses/stats/count` - Estatísticas de licenças

## 🗄️ Estrutura do Banco de Dados

### Collections

#### Users
```javascript
{
  userId: String,        // ID do usuário do Discord
  username: String,      // Nome de usuário
  hwid: String,          // Hardware ID (opcional)
  product: String,       // Nome do produto
  expiry: Date,          // Data de expiração
  role: String,          // Role (User, Dev, Owner)
  createdBy: {
    _id: String,
    username: String
  }
}
```

#### Products
```javascript
{
  name: String,          // Nome único do produto
  version: String,       // Versão do produto
  isEnabled: Boolean,    // Status ativo/inativo
  downloadUrl: String,   // Link de download (opcional)
  tutorialUrl: String,   // Link do tutorial
  createdAt: Date,
  updatedAt: Date
}
```

#### Licenses
```javascript
{
  key: String,           // Chave única da licença
  product: String,       // Nome do produto
  expiry: Date,          // Data de expiração
  role: String,          // Role (User, Dev, Owner)
  isUsed: Boolean,       // Se foi usada
  username: String,      // Usuário que usou (opcional)
  password: String,      // Senha (opcional)
  hwid: String,          // Hardware ID (opcional)
  createdBy: {
    _id: String,
    username: String
  }
}
```

## 🔗 Webhooks

O sistema envia webhooks para o Discord sempre que:
- Um usuário é criado/removido
- Um produto é criado/removido/alterado
- Licenças são geradas
- HWID é resetado
- Expiração de usuário é estendida

## 🛠️ Tecnologias Utilizadas

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MongoDB** - Banco de dados
- **Mongoose** - ODM para MongoDB
- **Axios** - Cliente HTTP para webhooks
- **Moment.js** - Manipulação de datas
- **CORS** - Cross-Origin Resource Sharing
- **dotenv** - Gerenciamento de variáveis de ambiente

## 📝 Exemplo de Uso

### Criar um Usuário
```javascript
POST /api/users
{
  "userId": "123456789",
  "username": "usuario123",
  "product": "FreeFire",
  "expiry": "1month",
  "role": "User",
  "createdBy": {
    "_id": "admin",
    "username": "Admin"
  }
}
```

### Gerar Licenças
```javascript
POST /api/licenses/generate
{
  "product": "FreeFire",
  "expiry": "1month",
  "quantity": 5,
  "role": "User",
  "createdBy": {
    "_id": "admin",
    "username": "Admin"
  }
}
```

### Criar um Produto
```javascript
POST /api/products
{
  "name": "FreeFire",
  "version": "1.0.0"
}
```

## 🔧 Desenvolvimento

Para desenvolvimento, use:
```bash
npm run dev
```

Isso iniciará o servidor com nodemon para reinicialização automática quando houver mudanças nos arquivos.
