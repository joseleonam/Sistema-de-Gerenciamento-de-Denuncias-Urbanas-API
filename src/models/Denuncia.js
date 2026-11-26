const db = require('../database/database');

const Localizacao = require('./Localizacao');
const Usuario = require('./Usuario');
const Status = require('./Status');
const DenunciaCategoria = require('./DenunciaCategoria');
const Atendimento = require('./Atendimento');

const Denuncia = {

    // ==========================
    // LISTAR
    // ==========================

    listar() {

        const denuncias = db.prepare(`
            SELECT
                d.*,
                s.situacao AS status_situacao,
                s.descricao AS status_descricao,
                l.logradouro AS local_logradouro,
                l.numero AS local_numero,
                l.complemento AS local_complemento,
                l.bairro AS local_bairro,
                l.cidade AS local_cidade,
                l.estado AS local_estado,
                l.cep AS local_cep,
                l.latitude AS local_latitude,
                l.longitude AS local_longitude
            FROM denuncias d
            LEFT JOIN status s ON s.id = d.status_id
            LEFT JOIN localizacoes l ON l.id = d.localizacao_id
            ORDER BY d.created_at DESC
        `).all().map((row) => {
            const {
                status_situacao,
                status_descricao,
                local_logradouro,
                local_numero,
                local_complemento,
                local_bairro,
                local_cidade,
                local_estado,
                local_cep,
                local_latitude,
                local_longitude,
                ...denuncia
            } = row;

            return {
                ...denuncia,
                status: denuncia.status_id
                    ? {
                        id: denuncia.status_id,
                        situacao: status_situacao,
                        descricao: status_descricao
                    }
                    : null,
                localizacao: denuncia.localizacao_id
                    ? {
                        id: denuncia.localizacao_id,
                        logradouro: local_logradouro,
                        numero: local_numero,
                        complemento: local_complemento,
                        bairro: local_bairro,
                        cidade: local_cidade,
                        estado: local_estado,
                        cep: local_cep,
                        latitude: local_latitude,
                        longitude: local_longitude
                    }
                    : null
            };
        });

        if (denuncias.length === 0) {
            return denuncias;
        }

        const placeholders = denuncias.map(() => '?').join(', ');
        const categorias = db.prepare(`
            SELECT
                dc.denuncia_id,
                c.id,
                c.nome,
                c.descricao,
                c.ativa
            FROM denuncia_categoria dc
            INNER JOIN categorias c ON c.id = dc.categoria_id
            WHERE dc.denuncia_id IN (${placeholders})
            ORDER BY c.id
        `).all(...denuncias.map((denuncia) => denuncia.id));

        const categoriasPorDenuncia = new Map();
        for (const { denuncia_id, ...categoria } of categorias) {
            const categoriasDaDenuncia =
                categoriasPorDenuncia.get(denuncia_id) || [];
            categoriasDaDenuncia.push(categoria);
            categoriasPorDenuncia.set(denuncia_id, categoriasDaDenuncia);
        }

        return denuncias.map((denuncia) => ({
            ...denuncia,
            categorias: categoriasPorDenuncia.get(denuncia.id) || [],
        }));

    },


    // ==========================
    // BUSCAR POR ID
    // ==========================

    buscarPorId(id) {

        return db.prepare(`
            SELECT *
            FROM denuncias
            WHERE id = ?
        `).get(id);

    },


    // ==========================
    // CRIAR
    // ==========================

    criar(dados) {
        if (!Array.isArray(dados.categoria_ids) || dados.categoria_ids.length === 0) {
            throw new Error('Selecione pelo menos uma categoria para a denúncia');
        }

        const criarDenuncia = db.transaction(() => {
            const localizacao = Localizacao.criar(dados.localizacao);
            const status = Status.criar({
                situacao: 'aberto',
                descricao: 'Denúncia registrada'
            });

            const resultado = db.prepare(`
                INSERT INTO denuncias (
                    titulo,
                    descricao,
                    prioridade,
                    usuario_id,
                    localizacao_id,
                    status_id
                )
                VALUES (?, ?, ?, ?, ?, ?)
            `).run(
                dados.titulo,
                dados.descricao,
                dados.prioridade || 'media',
                dados.usuario_id,
                localizacao.id,
                status.id
            );

            const denunciaId = resultado.lastInsertRowid;
            for (const categoriaId of dados.categoria_ids || []) {
                DenunciaCategoria.adicionar(denunciaId, categoriaId);
            }

            return denunciaId;
        });

        const denunciaId = criarDenuncia();
        return this.listarComRelacionamentos(denunciaId);
    },


    // ==========================
    // ATUALIZAR
    // ==========================

    atualizar(id, dados) {

        const denuncia = this.buscarPorId(id);

        if (!denuncia) {
            return null;
        }

        if (
            dados.categoria_ids !== undefined &&
            (!Array.isArray(dados.categoria_ids) || dados.categoria_ids.length === 0)
        ) {
            throw new Error('A denúncia deve possuir pelo menos uma categoria');
        }

        // --------------------------
        // Atualiza denúncia
        // --------------------------

        db.prepare(`
            UPDATE denuncias
            SET titulo = ?,
                descricao = ?,
                prioridade = ?,
                localizacao_id = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(
            dados.titulo,
            dados.descricao,
            dados.prioridade,
            dados.localizacao_id || denuncia.localizacao_id,
            id
        );


        // --------------------------
        // Atualiza localização
        // --------------------------

        if (dados.localizacao) {

            Localizacao.atualizar(
                denuncia.localizacao_id,
                dados.localizacao
            );

        }


        // --------------------------
        // Atualiza categorias
        // --------------------------

        if (dados.categoria_ids !== undefined) {

            DenunciaCategoria.removerPorDenuncia(id);


            for (const categoriaId of dados.categoria_ids) {

                DenunciaCategoria.adicionar(id,categoriaId);

            }

        }

        // --------------------------
        // Retorna completa
        // --------------------------

        return this.listarComRelacionamentos(id);

    },


    // ==========================
    // EXCLUIR
    // ==========================

    excluir(id) {

        const denuncia = this.buscarPorId(id);

        if (!denuncia) {
            return null;
        }


        const excluirDenuncia = db.transaction(() => {
            DenunciaCategoria.removerPorDenuncia(id);

            const resultado = db.prepare(`
                DELETE FROM denuncias
                WHERE id = ?
            `).run(id);

            if (denuncia.localizacao_id) {
                Localizacao.excluir(denuncia.localizacao_id);
            }

            if (denuncia.status_id) {
                Status.excluir(denuncia.status_id);
            }

            return resultado;
        });

        return excluirDenuncia();

    },


    // ==========================
    // BUSCAR COMPLETA
    // ==========================

    listarComRelacionamentos(id) {

        const denuncia = this.buscarPorId(id);

        if (!denuncia) {
            return null;
        }


        // --------------------------
        // Usuário
        // --------------------------

        const usuario = Usuario.buscarPorId(
            denuncia.usuario_id
        );


        // --------------------------
        // Localização
        // --------------------------

        const localizacao = Localizacao.buscarPorId(
            denuncia.localizacao_id
        );


        // --------------------------
        // Status
        // --------------------------

        const status = denuncia.status_id
            ? Status.buscarPorId(denuncia.status_id)
            : null;


        // --------------------------
        // Categorias
        // --------------------------

        const categorias =
            DenunciaCategoria.listarCategoriasPorDenuncia(id);

        // --------------------------
        // Atendimentos
        // --------------------------
        const atendimentos = Atendimento.listarPorDenuncia(id);


        return {
            ...denuncia,
            usuario,
            localizacao,
            status,
            categorias,
            atendimentos
        };

    }

};


module.exports = Denuncia;