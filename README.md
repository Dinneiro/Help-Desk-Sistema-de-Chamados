# Help Desk / Sistema de Chamados

Projeto de vitrine para portfólio de TI: um sistema simples de abertura e gestão de chamados (tickets), simulando rotinas de suporte técnico.

## 🎯 Objetivo
Demonstrar habilidades úteis para vagas de **Suporte Técnico / Help Desk / TI Jr**:
- organização de atendimento
- registro de informações
- controle de prioridade e status
- visão de processo (abertura → atendimento → resolução)

## ✨ Funcionalidades
- Abertura de chamado com validação de campos
- Geração automática de protocolo (ID)
- Prioridade: Baixa, Média, Alta
- Status: Aberto, Em andamento, Resolvido
- Filtro por status e busca por texto
- Contadores (total, abertos, em andamento, resolvidos)
- Persistência no navegador via `localStorage` (os dados continuam após recarregar)
- Interface responsiva (desktop/mobile)

## 🛠️ Tecnologias
- HTML5
- CSS3
- JavaScript (Vanilla)
- LocalStorage (persistência local)

## ▶️ Como executar
Não precisa instalar nada.

1. Baixe/clones este repositório
2. Abra o arquivo `index.html` no navegador

> Dica: no VS Code, você pode usar a extensão "Live Server".

## 📁 Estrutura
```text
.
├── index.html   # Estrutura da página
├── style.css    # Estilos
├── app.js       # Regras e interações
└── README.md
```

## 💡 Regras de negócio implementadas
- Campos obrigatórios na abertura do chamado
- Protocolo único por ticket
- Data/hora de abertura registrada automaticamente
- Atualização de status com reflexão imediata nos contadores
- Busca por nome, assunto, categoria ou protocolo

## 🔮 Melhorias futuras (próximos passos)
- Login de atendente/admin
- Histórico de comentários por chamado
- SLA por prioridade (ex.: alta = 4h)
- Exportação CSV
- Backend com API + banco de dados

## 👤 Autor
**Thiago Oliveira**  
- GitHub: https://github.com/Dinneiro
- LinkedIn: https://www.linkedin.com/in/thiagooliveirabydev/

---
Projeto criado para fins de estudo e portfólio.
