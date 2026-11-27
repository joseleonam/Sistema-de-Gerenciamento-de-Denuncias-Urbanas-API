export const prioridades = ['baixa', 'media', 'alta', 'urgente'];
export const prioridadePadrao = 'media';

export const situacoes = [
    'aberto',
    'em_analise',
    'em_andamento',
    'resolvido',
    'arquivado'
];

export const tiposConta = {
    USUARIO: 'usuario',
    ORGAO: 'orgao'
};

export const apresentacaoSituacoes = {
    aberto: { grupo: 'open', rotulo: 'Aberta' },
    em_analise: { grupo: 'progress', rotulo: 'Em análise' },
    em_andamento: { grupo: 'progress', rotulo: 'Em andamento' },
    resolvido: { grupo: 'done', rotulo: 'Concluída' },
    arquivado: { grupo: 'done', rotulo: 'Arquivada' },
    concluido: { grupo: 'done', rotulo: 'Concluída' },
    concluida: { grupo: 'done', rotulo: 'Concluída' }
};