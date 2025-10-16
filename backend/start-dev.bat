@echo off
echo ========================================
echo    VYNTRA BACKEND - DESENVOLVIMENTO
echo ========================================
echo.

echo Verificando se o Node.js esta instalado...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERRO: Node.js nao encontrado!
    echo Por favor, instale o Node.js em: https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js encontrado!
echo.

echo Verificando se as dependencias estao instaladas...
if not exist "node_modules" (
    echo Instalando dependencias...
    npm install
    if %errorlevel% neq 0 (
        echo ERRO: Falha ao instalar dependencias!
        pause
        exit /b 1
    )
    echo Dependencias instaladas com sucesso!
) else (
    echo Dependencias ja estao instaladas.
)

echo.
echo Verificando arquivo .env...
if not exist ".env" (
    echo Criando arquivo .env...
    echo MONGODB_URL=mongodb+srv://quanthy:36761829@cluster0.3sfosr5.mongodb.net/Auth > .env
    echo WEBHOOK_URL=https://discord.com/api/webhooks/1425852733008908288/zEgBNefjpsbtRgfYqZyyYclLfvUbn-25rgmKA4iv_MU4HUzZkx985axSWxmgxp9ZoOMO >> .env
    echo PORT=3001 >> .env
    echo Arquivo .env criado com sucesso!
) else (
    echo Arquivo .env ja existe.
)

echo.
echo ========================================
echo    INICIANDO SERVIDOR (DESENVOLVIMENTO)...
echo ========================================
echo.
echo Servidor rodando em: http://localhost:3001
echo Dashboard: http://localhost:3001/api/dashboard/stats
echo.
echo Modo desenvolvimento ativo - reinicializacao automatica
echo Pressione Ctrl+C para parar o servidor
echo.

npm run dev
