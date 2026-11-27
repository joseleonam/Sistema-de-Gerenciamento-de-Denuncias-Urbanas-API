const express = require('express');

const db = require('../database/database');
const Atendimento = require('../models/Atendimento');
const Denuncia = require('../models/Denuncia');
const OrgaoResponsavel = require('../models/OrgaoResponsavel');
const Status = require('../models/Status');
const { situacoes } = require('../constants/constants');

const router = express.Router();


// ==========================
// GET /atendimentos
// ==========================

router.get('/', (req, res) => {

    try {

        const atendimentos = Atendimento.listar();

        res.status(200).json(atendimentos);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            erro: 'Erro ao listar atendimentos'
        });

    }

});


// ==========================
// GET /atendimentos/denuncia/:id
// ==========================

router.get('/denuncia/:id', (req, res) => {

    try {

        const denunciaId = Number(req.params.id);


        if (isNaN(denunciaId)) {

            return res.status(400).json({
                erro: 'ID da denúncia inválido'
            });

        }


        const denuncia = Denuncia.buscarPorId(denunciaId);


        if (!denuncia) {

            return res.status(404).json({
                erro: 'Denúncia não encontrada'
            });

        }


        const atendimentos = Atendimento.listarPorDenuncia(denunciaId);


        res.status(200).json(atendimentos);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            erro: 'Erro ao listar atendimentos da denúncia'
        });

    }

});


// ==========================
// GET /atendimentos/:id
// ==========================

router.get('/:id', (req, res) => {

    try {

        const id = Number(req.params.id);

        if (isNaN(id)) {

            return res.status(400).json({
                erro: 'ID inválido'
            });

        }


        const atendimento = Atendimento.buscarPorId(id);


        if (!atendimento) {

            return res.status(404).json({
                erro: 'Atendimento não encontrado'
            });

        }


        res.status(200).json(atendimento);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            erro: 'Erro ao buscar atendimento'
        });

    }

});


// ==========================
// POST /atendimentos
// ==========================

router.post('/', (req, res) => {

    try {

        const {
            denuncia_id,
            orgao_responsavel_id,
            responsavel_nome,
            observacao,
            data_inicio,
            data_conclusao,
            custo_estimado
        } = req.body;


        // ==========================
        // VALIDAÇÕES
        // ==========================

        if (
            !Number.isInteger(Number(denuncia_id)) ||
            Number(denuncia_id) <= 0 ||
            !Number.isInteger(Number(orgao_responsavel_id)) ||
            Number(orgao_responsavel_id) <= 0
        ) {

            return res.status(400).json({
                erro: 'denuncia_id e orgao_responsavel_id são obrigatórios e devem ser válidos'
            });

        }

        const orgao = OrgaoResponsavel.buscarPorId(
            Number(orgao_responsavel_id)
        );
        if (!orgao || orgao.ativo !== 1) {
            return res.status(400).json({
                erro: 'Órgão responsável não encontrado ou inativo'
            });
        }


        // ==========================
        // VERIFICA DENÚNCIA
        // ==========================

        const denuncia = Denuncia.buscarPorId(Number(denuncia_id));


        if (!denuncia) {

            return res.status(404).json({
                erro: 'Denúncia não encontrada'
            });

        }


        // ==========================
        // CUSTO
        // ==========================

        if (
            custo_estimado !== undefined &&
            custo_estimado !== null &&
            (!Number.isFinite(Number(custo_estimado)) ||
                Number(custo_estimado) < 0)
        ) {

            return res.status(400).json({
                erro: 'O custo estimado não pode ser negativo'
            });

        }


        // ==========================
        // CRIA
        // ==========================

        const criarAtendimento = db.transaction(() => {
            let statusId = denuncia.status_id;
            if (!statusId) {
                statusId = Status.criar({
                    situacao: 'aberto',
                    descricao: 'Denúncia registrada'
                }).id;
                db.prepare(`
                    UPDATE denuncias
                    SET status_id = ?,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                `).run(statusId, Number(denuncia_id));
            }

            const atendimento = Atendimento.criar({
                denuncia_id: Number(denuncia_id),
                orgao_responsavel_id: Number(orgao_responsavel_id),
                responsavel_nome,
                observacao,
                data_inicio,
                data_conclusao,
                custo_estimado:
                    custo_estimado !== undefined
                        ? Number(custo_estimado)
                        : null
            });

            Status.atualizar(
                statusId,
                {
                    situacao: 'em_andamento',
                    descricao: 'Atendimento iniciado'
                }
            );
            return atendimento;
        });
        const atendimento = criarAtendimento();

        res.status(201).json(atendimento);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            erro: 'Erro ao cadastrar atendimento'
        });

    }

});


// ==========================
// PUT /atendimentos/:id
// ==========================

router.put('/:id', (req, res) => {

    try {

        const id = Number(req.params.id);


        if (isNaN(id)) {

            return res.status(400).json({
                erro: 'ID inválido'
            });

        }

        // ==========================
        // VERIFICA ATENDIMENTO E DENÚNCIA
        // ==========================

        const atendimento = Atendimento.buscarPorId(id);

        if (!atendimento) {

            return res.status(404).json({
                erro: 'Atendimento não encontrado'
            });

        }

        const denuncia = Denuncia.buscarPorId(Number(atendimento.denuncia_id));


        if (!denuncia) {

            return res.status(404).json({
                erro: 'Denúncia não encontrada'
            });

        }


        const {
            orgao_responsavel,
            responsavel_nome,
            observacao,
            data_conclusao,
            custo_estimado,
            concluir,
            situacao
        } = req.body;


        // ==========================
        // VALIDAÇÕES
        // ==========================

        if (
            custo_estimado !== undefined &&
            custo_estimado !== null &&
            (!Number.isFinite(Number(custo_estimado)) ||
                Number(custo_estimado) < 0)
        ) {

            return res.status(400).json({
                erro: 'O custo estimado não pode ser negativo'
            });

        }

        if (concluir !== undefined && typeof concluir !== 'boolean') {
            return res.status(400).json({
                erro: 'O campo concluir deve ser booleano'
            });
        }

        if (situacao !== undefined && !situacoes.includes(situacao)) {
            return res.status(400).json({
                erro: 'Situação inválida',
                situacoes
            });
        }

        const concluindoAgora =
            concluir === true &&
            (atendimento.data_conclusao === null ||
                atendimento.data_conclusao === undefined);
        const dataConclusaoAtualizada = concluindoAgora
            ? new Date().toISOString()
            : data_conclusao;
        const situacaoAtualizada =
            situacao !== undefined
                ? situacao
                : dataConclusaoAtualizada !== null &&
                    dataConclusaoAtualizada !== undefined
                  ? 'resolvido'
                  : undefined;

        const atualizarAtendimento = db.transaction(() => {
            const atualizado = Atendimento.atualizar(id, {

                orgao_responsavel,
                responsavel_nome,
                observacao,
                data_conclusao: dataConclusaoAtualizada,
                custo_estimado:
                    custo_estimado !== undefined &&
                    custo_estimado !== null
                        ? Number(custo_estimado)
                        : custo_estimado

            });

            if (denuncia.status_id && situacaoAtualizada !== undefined) {
                const statusAtual = Status.buscarPorId(denuncia.status_id);
                Status.atualizar(
                    denuncia.status_id,
                    {
                        situacao: situacaoAtualizada,
                        descricao: statusAtual ? statusAtual.descricao : null
                    }
                );
            }
            return atualizado;
        });
        const atualizado = atualizarAtendimento();


        res.status(200).json(atualizado);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            erro: 'Erro ao atualizar atendimento'
        });

    }

});


// ==========================
// DELETE /atendimentos/:id
// ==========================

router.delete('/:id', (req, res) => {

    try {

        const id = Number(req.params.id);


        if (isNaN(id)) {

            return res.status(400).json({
                erro: 'ID inválido'
            });

        }


        const atendimento = Atendimento.buscarPorId(id);


        if (!atendimento) {

            return res.status(404).json({
                erro: 'Atendimento não encontrado'
            });

        }


        Atendimento.excluir(id);


        res.status(200).json({
            mensagem: 'Atendimento excluído com sucesso'
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            erro: 'Erro ao excluir atendimento'
        });

    }

});


module.exports = router;