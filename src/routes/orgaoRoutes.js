const express = require('express');
const OrgaoResponsavel = require('../models/OrgaoResponsavel');

const router = express.Router();
const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get('/', (req, res) => {
    try {
        return res.status(200).json(OrgaoResponsavel.listar());
    } catch (error) {
        console.error(error);
        return res.status(500).json({ erro: 'Erro ao listar órgãos' });
    }
});

router.get('/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ erro: 'ID inválido' });
    }

    try {
        const orgao = OrgaoResponsavel.buscarPorId(id);
        if (!orgao) {
            return res.status(404).json({ erro: 'Órgão não encontrado' });
        }
        return res.status(200).json(orgao);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ erro: 'Erro ao buscar órgão' });
    }
});

router.post('/', (req, res) => {
    const { nome, email, telefone, senha } = req.body || {};
    if (
        typeof nome !== 'string' ||
        nome.trim().length < 2 ||
        typeof email !== 'string' ||
        !emailValido.test(email.trim()) ||
        typeof senha !== 'string' ||
        senha.length < 8
    ) {
        return res.status(400).json({
            erro: 'Informe nome, e-mail válido e senha com pelo menos 8 caracteres'
        });
    }

    try {
        const orgao = OrgaoResponsavel.criar({
            nome: nome.trim(),
            email: email.trim(),
            telefone,
            senha
        });
        return res.status(201).json(orgao);
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({ erro: 'E-mail já cadastrado' });
        }
        console.error(error);
        return res.status(500).json({ erro: 'Erro ao cadastrar órgão' });
    }
});

router.put('/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ erro: 'ID inválido' });
    }

    const { nome, email, telefone, senha, ativo } = req.body || {};
    if (
        typeof nome !== 'string' ||
        nome.trim().length < 2 ||
        typeof email !== 'string' ||
        !emailValido.test(email.trim()) ||
        typeof ativo !== 'boolean'
    ) {
        return res.status(400).json({
            erro: 'Informe nome, e-mail válido e o estado ativo do órgão'
        });
    }
    if (senha !== undefined && (typeof senha !== 'string' || senha.length < 8)) {
        return res.status(400).json({
            erro: 'A senha deve possuir pelo menos 8 caracteres'
        });
    }

    try {
        if (!OrgaoResponsavel.buscarPorId(id)) {
            return res.status(404).json({ erro: 'Órgão não encontrado' });
        }
        const orgao = OrgaoResponsavel.atualizar(id, {
            nome: nome.trim(),
            email: email.trim(),
            telefone,
            senha,
            ativo: ativo ? 1 : 0
        });
        return res.status(200).json(orgao);
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({ erro: 'E-mail já cadastrado' });
        }
        console.error(error);
        return res.status(500).json({ erro: 'Erro ao atualizar órgão' });
    }
});

router.delete('/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ erro: 'ID inválido' });
    }

    try {
        if (!OrgaoResponsavel.buscarPorId(id)) {
            return res.status(404).json({ erro: 'Órgão não encontrado' });
        }
        OrgaoResponsavel.excluir(id);
        return res.status(200).json({ mensagem: 'Órgão excluído com sucesso' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ erro: 'Erro ao excluir órgão' });
    }
});

module.exports = router;
