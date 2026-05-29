# Repositor Pro

Página web estática para prototipar o acompanhamento de desempenho de repositores de atacarejo.

## Como executar

```powershell
cd outputs\repositor-performance-app
python -m http.server 4173
```

Acesse `http://localhost:4173`.

## O que a página mostra

- Dashboard com ranking, média geral, média mensal, média por setor e evolução.
- Cadastro visual de repositores.
- Avaliação diária com cálculo automático da nota ponderada.
- Destaque de meta mínima de 8,50 pontos.
- Área de planos de ação para notas abaixo da meta.
- Tela de relatórios com filtros e botões de exportação simulados.

Esta versão é somente frontend estático, sem banco de dados ou autenticação real.
