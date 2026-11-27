function normalizar(valor) {
  return String(valor || '').trim().toLowerCase();
}

function normalizarSituacao(situacao) {
  return normalizar(situacao).replace(/[\s-]+/g, '_');
}

function categoriasDaDenuncia(denuncia) {
  if (Array.isArray(denuncia.categorias) && denuncia.categorias.length > 0) {
    return denuncia.categorias;
  }

  return denuncia.categoria ? [denuncia.categoria] : [];
}

export function obterCategoriasDenuncias(denuncias) {
  const categorias = new Map();

  for (const denuncia of denuncias) {
    for (const categoria of categoriasDaDenuncia(denuncia)) {
      const nome = typeof categoria === 'string' ? categoria : categoria?.nome;
      const chave = normalizar(nome);

      if (chave && !categorias.has(chave)) {
        categorias.set(chave, { chave, nome: nome.trim() });
      }
    }
  }

  return [...categorias.values()].sort((a, b) =>
    a.nome.localeCompare(b.nome, 'pt-BR')
  );
}

export function filtrarDenuncias(denuncias, filtro) {
  if (!filtro) return denuncias;

  if (filtro.tipo === 'categoria') {
    return denuncias.filter((denuncia) =>
      categoriasDaDenuncia(denuncia).some((categoria) => {
        const nome = typeof categoria === 'string' ? categoria : categoria?.nome;
        return normalizar(nome) === filtro.valor;
      })
    );
  }

  if (filtro.tipo === 'prioridade') {
    return denuncias.filter(
      (denuncia) => normalizar(denuncia.prioridade || 'media') === filtro.valor
    );
  }

  if (filtro.tipo === 'status') {
    return denuncias.filter(
      (denuncia) =>
        normalizarSituacao(denuncia.status?.situacao) ===
        normalizarSituacao(filtro.valor)
    );
  }

  return denuncias;
}
