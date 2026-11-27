const db = require('../database/database');
const { hashSenha } = require('./Seguranca');

const Usuario = {
    listar() {
        return db.prepare(`
            SELECT id, nome, email, cpf, telefone, ativo, created_at
            FROM usuarios
            ORDER BY id
        `).all();
    },

    buscarPorId(id) {
        return db.prepare(`
            SELECT id, nome, email, cpf, telefone, ativo, created_at
            FROM usuarios
            WHERE id = ?
        `).get(id);
    },

    criar(dados) {
        const resultado = db.prepare(`
            INSERT INTO usuarios (
                nome,
                email,
                cpf,
                telefone,
                password_hash
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            dados.nome,
            dados.email.trim().toLowerCase(),
            dados.cpf,
            dados.telefone || null,
            hashSenha(dados.senha)
        );

        return this.buscarPorId(resultado.lastInsertRowid);
    },

    atualizar(id, dados) {
        if (dados.senha !== undefined) {
            db.prepare(`
                UPDATE usuarios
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
                UPDATE usuarios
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
            DELETE FROM usuarios
            WHERE id = ?
        `).run(id);
    }
};

module.exports = Usuario;