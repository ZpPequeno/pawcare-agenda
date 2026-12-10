# PawCare Agenda

Site ficticio para portfolio no GitHub, criado como uma landing page com prototipo funcional de agendamento para banho e tosa.

![Print do site funcionando](docs/print.png)

**Demo:** https://zppequeno.github.io/pawcare-agenda/

## Objetivo

O projeto simula uma solucao para pet shops que desejam organizar pedidos de banho e tosa. O usuario pode preencher dados do tutor, cadastrar informacoes do pet, escolher servico, data e horario. Os agendamentos aparecem em um painel demo com filtro por status.

## Funcionalidades

- Landing page responsiva
- Vitrine de servicos
- Formulario de cadastro do tutor e do pet
- Simulacao de agendamento
- Lista de agendamentos cadastrados
- Filtro por status
- Alteracao de status para confirmado ou concluido
- Exclusao de agendamento individual
- Validacao de data: nao permite agendar no passado
- Persistencia com `localStorage` (dados corrompidos sao descartados e a demo e restaurada)
- Protecao contra XSS: dados digitados sao exibidos como texto, nao como HTML

## Tecnologias

- HTML5
- CSS3
- JavaScript
- LocalStorage

## Como executar

1. Baixe ou clone este repositorio.
2. Abra o arquivo `index.html` no navegador.
3. Para publicar, use GitHub Pages.

## Estrutura

```text
pawcare-agenda/
├── index.html
├── styles.css
├── script.js
├── LICENSE
├── .gitignore
└── README.md
```

## Observacao

Este projeto e ficticio e foi criado apenas para fins de portfolio. Nenhum dado real deve ser inserido em producao sem backend seguro, autenticacao adequada, politica de privacidade e cuidados com LGPD.
