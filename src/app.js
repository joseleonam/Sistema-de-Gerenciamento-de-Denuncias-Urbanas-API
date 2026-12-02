const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');

const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
}

const authRoutes = require('./routes/authRoutes');
const orgaoRoutes = require('./routes/orgaoRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const categoriaRoutes = require('./routes/categoriaRoutes');
const localizacaoRoutes = require('./routes/localizacaoRoutes');
const statusRoutes = require('./routes/statusRoutes');
const denunciaRoutes = require('./routes/denunciaRoutes');
const atendimentoRoutes = require('./routes/atendimentoRoutes');

const app = express();
const apiUrl = process.env.EXPO_PUBLIC_API_URL;
const allowedOrigins = new Set();

if (apiUrl) {
    for (let port = 8081; port <= 8089; port += 1) {
        const frontendOrigin = new URL(apiUrl);
        frontendOrigin.port = String(port);
        allowedOrigins.add(frontendOrigin.origin);
        allowedOrigins.add(`http://localhost:${port}`);
        allowedOrigins.add(`http://127.0.0.1:${port}`);
    }
}

const corsOrigin = apiUrl
    ? (origin, callback) => callback(null, allowedOrigins.has(origin))
    : '*';

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        mensagem: 'API de Gerenciamento de Denúncias Urbanas funcionando!'
    });
});

app.use('/auth', authRoutes);
app.use('/orgaos', orgaoRoutes);
app.use('/usuarios', usuarioRoutes);
app.use('/categorias', categoriaRoutes);
app.use('/localizacoes', localizacaoRoutes);
app.use('/status', statusRoutes);
app.use('/denuncias', denunciaRoutes);
app.use('/atendimentos', atendimentoRoutes);

module.exports = app;
