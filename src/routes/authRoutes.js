const express = require('express');
const Auth = require('../models/Auth');

const router = express.Router();

router.post('/login', (req, res) => {
    const { tipo, email, senha } = req.body || {};
    if (
        !['usuario', 'orgao'].includes(tipo) ||
        typeof email !== 'string' ||
        typeof senha !== 'string' ||
        !email.trim() ||
        !senha
    ) {
        return res.status(400).json({
            erro: 'Tipo de conta, e-mail e senha são obrigatórios'
        });
    }

    try {
        const conta = Auth.login(tipo, email, senha);
        if (!conta) {
            return res.status(401).json({
                erro: 'E-mail ou senha inválidos'
            });
        }

        return res.status(200).json(conta);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            erro: 'Erro ao realizar login'
        });
    }
});

module.exports = router;
