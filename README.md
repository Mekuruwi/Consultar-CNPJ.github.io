# Consulta CNPJ

Uma ferramenta web simples para consultar informações de empresas brasileiras através do CNPJ usando a [BrasilAPI](https://brasilapi.com.br/).

## 📋 Descrição

Esta aplicação HTML permite:
- Consultar múltiplos CNPJs de uma vez
- Importar arquivos (.txt, .csv, .xlsx) com lista de CNPJs
- Visualizar resultados diretamente no navegador
- Exportar resultados em formato Excel (.xlsx)

## 🚀 Funcionalidades

- **Consulta em Lote**: Cole múltiplos CNPJs (um por linha) ou faça upload de um arquivo
- **Suporte a Arquivos**: Aceita arquivos `.txt`, `.csv` e `.xlsx`
- **Campos personalizáveis**: Escolha quais dados recebidos da API serão exibidos e exportados
- A consulta continua recebendo a resposta completa da API; os campos selecionados controlam a tela e as colunas da planilha
- **Preferências locais**: A seleção de campos é salva no navegador usado
- **Validação de CNPJ**: Confere formato e dígitos verificadores antes de consultar, incluindo CNPJs alfanuméricos
- **Erros identificados**: Distingue CNPJs não encontrados, entradas inválidas e falhas temporárias; só repete falhas temporárias
- **Busca e filtros**: Localize resultados por CNPJ, empresa, UF ou CNAE e filtre pelo status
- **Resumo do lote**: Veja quantos registros foram encontrados, não encontrados, inválidos ou falharam
- **Dados formatados**: Datas, telefones, CEP e capital social ficam mais legíveis na tela
- **Exportação**: Baixe os resultados em formato Excel para análise posterior
- **Interface Responsiva**: Design moderno e adaptável a diferentes dispositivos

## 💻 Como Usar

### Opção 1: Consulta Manual
1. Abra o arquivo `index.html` em qualquer navegador moderno
2. Selecione os campos que deseja consultar na área **"Campos para resultados e planilha"**
3. Digite ou cole os CNPJs na área de texto (um por linha)
4. Clique em **"Consultar CNPJs"**
5. Aguarde o carregamento, confira o resumo e use a busca ou o filtro de status para localizar registros

### Opção 2: Upload de Arquivo
1. Clique em **"Selecionar arquivo"** e selecione seu arquivo (.txt, .csv ou .xlsx)
2. Para arquivos Excel, a primeira coluna deve conter os CNPJs
3. Selecione os campos desejados
4. Clique em **"Consultar CNPJs"**
5. Os resultados serão exibidos na tela

### Exportar Resultados
- Após a consulta, clique em **"Baixar XLSX"** para salvar os dados em uma planilha Excel
- Use **"Selecionar todos"**, **"Limpar seleção"** ou a busca para ajustar os campos; essa escolha vale para a tela e para o XLSX
- A lista inclui campos conhecidos da BrasilAPI e incorpora automaticamente campos novos encontrados nas respostas
- Valores exibidos com formatação, como datas e capital social, mantêm o valor original na planilha. Listas e objetos aninhados são exportados como JSON.

## 📁 Estrutura de Arquivos

```
/
├── index.html   # Estrutura da aplicação
├── script.js    # Consulta, seleção de campos e exportação
└── style.css    # Estilos da interface
```

## 🔧 Requisitos

- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- Conexão com a internet (para acessar a API da BrasilAPI)
- Nenhuma instalação necessária - basta abrir o arquivo HTML

## 🛠️ Tecnologias Utilizadas

- **HTML5** - Estrutura da página
- **CSS3** - Estilização responsiva, tokens de cor e suporte a movimento reduzido
- **JavaScript Vanilla** - Lógica de consulta e manipulação de dados
- **[SheetJS (xlsx)](https://sheetjs.com/)** - Leitura e escrita de arquivos Excel
- **[BrasilAPI](https://brasilapi.com.br/api/cnpj/v1/)** - API pública para consulta de CNPJ

## ⚠️ Limitações

- A BrasilAPI pode ter limites de requisições simultâneas
- Algumas empresas podem não ter todos os dados disponíveis
- O desempenho depende da quantidade de CNPJs consultados

## 📝 Formato dos Dados de Saída

Os resultados e a planilha incluem os campos selecionados. Por padrão, ficam marcados o CNPJ consultado, razão social, nome fantasia, endereço completo, natureza jurídica e descrição da situação cadastral. A lista também oferece os demais campos conhecidos da BrasilAPI e adiciona campos novos encontrados em consultas. Listas e objetos são organizados em itens na tela e exportados como JSON; datas, telefones, CEP e capital social são formatados somente para exibição.

## 🔒 Privacidade

- Todas as consultas são feitas diretamente do seu navegador para a BrasilAPI
- Nenhum dado é armazenado em servidores externos
- Os resultados ficam apenas na sua sessão do navegador
- A seleção de campos é salva localmente no navegador (`localStorage`) e não sincroniza com outros navegadores ou computadores

## 📄 Licença

Este projeto é de uso livre e aberto.

## 🤝 Contribuição

Sinta-se à vontade para modificar e melhorar esta ferramenta conforme necessário.

---

**Desenvolvido para facilitar consultas de CNPJ em lote de forma simples e rápida.**
