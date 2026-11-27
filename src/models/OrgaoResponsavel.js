const db = require('../database/database');
const { hashSenha } = require('./Seguranca');

const camposPublicos = 'id, nome, email, telefone, ativo, created_at';

const OrgaoResponsavel = {
    listar() {
        return db.prepare(`
            SELECT ${camposPublicos}
            FROM orgaos_responsaveis
            ORDER BY nome
        `).all();
    },

    buscarPorId(id) {
        return db.prepare(`
            SELECT ${camposPublicos}
            FROM orgaos_responsaveis
            WHERE id = ?
        `).get(id);
    },

    criar(dados) {
        const resultado = db.prepare(`
            INSERT INTO orgaos_responsaveis (
                nome,
                email,
                telefone,
                password_hash
            )
            VALUES (?, ?, ?, ?)
        `).run(
            dados.nome,
            dados.email.trim().toLowerCase(),
            dados.telefone || null,
            hashSenha(dados.senha)
        );

        return this.buscarPorId(resultado.lastInsertRowid);
    },

    atualizar(id, dados) {
        if (dados.senha !== undefined) {
            db.prepare(`
                UPDATE orgaos_responsaveis
                SET nome = ?,
                    email = ?,
                    telefone = ?,
                    ativo = ?,
                    password_hash = ?
                WHERE id = ?
            `).run(
                dados.nome,
                dados.email.trim().toLowerCase(),
                dados.telefone || null,
                dados.ativo,
                hashSenha(dados.senha),
                id
            );
        } else {
            db.prepare(`
                UPDATE orgaos_responsaveis
                SET nome = ?,
                    email = ?,
                    telefone = ?,
                    ativo = ?
                WHERE id = ?
            `).run(
                dados.nome,
                dados.email.trim().toLowerCase(),
                dados.telefone || null,
                dados.ativo,
                id
            );
        }

        return this.buscarPorId(id);
    },

    excluir(id) {
        return db.prepare(`
            DELETE FROM orgaos_responsaveis
            WHERE id = ?
        `).run(id);
    }
};

module.exports = OrgaoResponsavel;
