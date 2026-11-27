const db = require('../database/database');
const { verificarSenha } = require('./Seguranca');

const tabelasPorTipo = {
    usuario: 'usuarios',
    orgao: 'orgaos_responsaveis'
};

const Auth = {
    login(tipo, email, senha) {
        if (!Object.prototype.hasOwnProperty.call(tabelasPorTipo, tipo)) {
            throw new Error('Tipo de conta inválido');
        }

        const tabela = tabelasPorTipo[tipo];

        if (typeof email !== 'string' || typeof senha !== 'string') {
            return null;
        }

        const conta = db.prepare(`
            SELECT id, nome, email, password_hash, ativo
            FROM ${tabela}
            WHERE email = ? COLLATE NOCASE
        `).get(email.trim());

        if (!conta || conta.ativo !== 1 || !verificarSenha(senha, conta.password_hash)) {
            return null;
        }

        const { password_hash, ...dadosPublicos } = conta;

        return {
            ...dadosPublicos,
            tipo
        };
    }
};

module.exports = Auth;
