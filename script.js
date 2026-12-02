function toggleProgress() {
  const content = document.getElementById('progress-content');
  const chevron = document.getElementById('chevron-icon');
  const oculto = content.classList.toggle('hidden');
  chevron.classList.toggle('rotated', oculto);
  document.getElementById('progress-toggle').setAttribute('aria-expanded', String(!oculto));
}

document.getElementById('file-upload').addEventListener('change', function(e) {
  const fileName = e.target.files[0] ? e.target.files[0].name : 'Selecionar arquivo (.xlsx, .csv, .txt)';
  document.getElementById('file-name-display').textContent = fileName;
});

let resultados = [];
const listaDiv = document.getElementById('lista-resultados');
document.getElementById('consultar-btn').addEventListener('click', consultarCNPJ);
document.getElementById('baixar-btn').addEventListener('click', baixarResultado);
document.getElementById('progress-toggle').addEventListener('click', toggleProgress);
document.getElementById('result-search').addEventListener('input', redesenharResultados);
document.getElementById('result-status').addEventListener('change', redesenharResultados);

const CAMPOS_INICIAIS = ['cnpj_consultado', 'api:razao_social', 'api:nome_fantasia', 'endereco_completo', 'api:natureza_juridica', 'situacao_cadastral_descricao'];
const CHAVE_PREFERENCIAS_CAMPOS = 'consulta-cnpj-campos-v1';
const ROTULOS_CAMPOS_AUXILIARES = {
  cnpj_consultado: 'CNPJ consultado',
  endereco_completo: 'Endereço completo',
  situacao_cadastral_descricao: 'Situação cadastral (descrição)',
  erro: 'Erro na consulta',
};
const ROTULOS_CAMPOS_API = {
  cnpj: 'CNPJ informado pela API',
  identificador_matriz_filial: 'Identificador matriz/filial',
  descricao_identificador_matriz_filial: 'Descrição matriz/filial',
  razao_social: 'Razão social',
  nome_fantasia: 'Nome fantasia',
  situacao_cadastral: 'Código da situação cadastral',
  descricao_situacao_cadastral: 'Descrição da situação cadastral',
  data_situacao_cadastral: 'Data da situação cadastral',
  motivo_situacao_cadastral: 'Motivo da situação cadastral',
  nome_cidade_exterior: 'Nome da cidade no exterior',
  codigo_natureza_juridica: 'Código da natureza jurídica',
  natureza_juridica: 'Natureza jurídica',
  data_inicio_atividade: 'Data de início da atividade',
  cnae_fiscal: 'CNAE fiscal',
  cnae_fiscal_descricao: 'Descrição do CNAE fiscal',
  descricao_tipo_de_logradouro: 'Tipo de logradouro',
  logradouro: 'Logradouro',
  numero: 'Número',
  complemento: 'Complemento',
  bairro: 'Bairro',
  cep: 'CEP',
  uf: 'UF',
  codigo_municipio: 'Código do município',
  municipio: 'Município',
  ddd_telefone_1: 'Telefone 1',
  ddd_telefone_2: 'Telefone 2',
  ddd_fax: 'Fax',
  qualificacao_do_responsavel: 'Qualificação do responsável',
  capital_social: 'Capital social',
  porte: 'Porte',
  descricao_porte: 'Descrição do porte',
  opcao_pelo_simples: 'Optante pelo Simples Nacional',
  data_opcao_pelo_simples: 'Data de opção pelo Simples Nacional',
  data_exclusao_do_simples: 'Data de exclusão do Simples Nacional',
  opcao_pelo_mei: 'Optante pelo MEI',
  situacao_especial: 'Situação especial',
  data_situacao_especial: 'Data da situação especial',
  cnaes_secundarios: 'CNAEs secundários',
  qsa: 'Quadro societário (QSA)'
};
const camposDisponiveis = new Map(Object.entries(ROTULOS_CAMPOS_AUXILIARES));
Object.entries(ROTULOS_CAMPOS_API).forEach(([campo, rotulo]) => camposDisponiveis.set(`api:${campo}`, rotulo));
const elementoStatusCampos = document.getElementById('field-settings-status');
let selecionarNovosCampos = false;
let erroAoCarregarPreferencias = false;

function carregarPreferenciasCampos() {
  try {
    const salvo = window.localStorage.getItem(CHAVE_PREFERENCIAS_CAMPOS);
    if (salvo === null) {
      return { campos: CAMPOS_INICIAIS, selecionarNovosCampos: false };
    }

    const preferencias = JSON.parse(salvo);
    if (Array.isArray(preferencias)) {
      return {
        campos: preferencias.filter(campo => typeof campo === 'string'),
        selecionarNovosCampos: false
      };
    }
    if (!preferencias || !Array.isArray(preferencias.campos) || typeof preferencias.selecionarNovosCampos !== 'boolean') {
      throw new Error('Formato de preferências inválido.');
    }
    return {
      campos: preferencias.campos.filter(campo => typeof campo === 'string'),
      selecionarNovosCampos: preferencias.selecionarNovosCampos
    };
  } catch (erro) {
    console.error('Não foi possível carregar as preferências de campos:', erro);
    erroAoCarregarPreferencias = true;
    return { campos: CAMPOS_INICIAIS, selecionarNovosCampos: false };
  }
}

const preferenciasCampos = carregarPreferenciasCampos();
const camposSelecionados = new Set(preferenciasCampos.campos);
selecionarNovosCampos = preferenciasCampos.selecionarNovosCampos;
camposSelecionados.forEach(campo => {
  if (!camposDisponiveis.has(campo)) camposDisponiveis.set(campo, obterRotuloCampo(campo));
});

function obterRotuloCampo(campo) {
  if (camposDisponiveis.has(campo)) return camposDisponiveis.get(campo);
  if (campo.startsWith('api:')) {
    const nomeCampo = campo.slice(4);
    if (ROTULOS_CAMPOS_API[nomeCampo]) return ROTULOS_CAMPOS_API[nomeCampo];
    campo = nomeCampo;
  }
  return campo
    .replace(/_/g, ' ')
    .replace(/\b\w/g, letra => letra.toUpperCase());
}

function atualizarContagemCampos() {
  const total = camposSelecionados.size;
  document.getElementById('field-count').textContent = `${total} ${total === 1 ? 'selecionado' : 'selecionados'}`;
}

function obterCamposSelecionados() {
  return Array.from(camposSelecionados).filter(campo => camposDisponiveis.has(campo));
}

function salvarPreferenciasCampos(mensagem) {
  try {
    window.localStorage.setItem(CHAVE_PREFERENCIAS_CAMPOS, JSON.stringify({
      campos: Array.from(camposSelecionados),
      selecionarNovosCampos
    }));
    elementoStatusCampos.textContent = mensagem || 'Preferências salvas neste navegador.';
    return true;
  } catch (erro) {
    console.error('Não foi possível salvar as preferências de campos:', erro);
    elementoStatusCampos.textContent = 'Não foi possível salvar a seleção neste navegador.';
    return false;
  }
}

function renderizarOpcoesCampos() {
  const opcoes = document.getElementById('field-options');
  const busca = document.getElementById('field-search').value.trim().toLocaleLowerCase('pt-BR');
  opcoes.innerHTML = '';

  const correspondencias = Array.from(camposDisponiveis.entries()).filter(([campo, rotulo]) =>
    `${rotulo} ${campo}`.toLocaleLowerCase('pt-BR').includes(busca)
  );

  correspondencias.forEach(([campo, rotulo]) => {
    const label = document.createElement('label');
    label.className = 'field-option';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = campo;
    checkbox.checked = camposSelecionados.has(campo);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) camposSelecionados.add(campo);
      else camposSelecionados.delete(campo);
      selecionarNovosCampos = false;
      atualizarContagemCampos();
      salvarPreferenciasCampos();
      redesenharResultados();
    });

    const texto = document.createElement('span');
    texto.textContent = rotulo;
    label.append(checkbox, texto);
    opcoes.appendChild(label);
  });

  if (!correspondencias.length) {
    const vazio = document.createElement('p');
    vazio.className = 'field-help';
    vazio.textContent = 'Nenhum campo encontrado.';
    opcoes.appendChild(vazio);
  }

  atualizarContagemCampos();
}

document.getElementById('field-search').addEventListener('input', renderizarOpcoesCampos);
document.getElementById('select-all-fields').addEventListener('click', () => {
  camposDisponiveis.forEach((rotulo, campo) => camposSelecionados.add(campo));
  selecionarNovosCampos = true;
  renderizarOpcoesCampos();
  salvarPreferenciasCampos('Todos os campos atuais e futuros foram selecionados.');
  redesenharResultados();
});
document.getElementById('clear-fields').addEventListener('click', () => {
  camposSelecionados.clear();
  selecionarNovosCampos = false;
  renderizarOpcoesCampos();
  salvarPreferenciasCampos('Nenhum campo selecionado.');
  redesenharResultados();
});
renderizarOpcoesCampos();
if (erroAoCarregarPreferencias) {
  elementoStatusCampos.textContent = 'Não foi possível ler a seleção salva; os campos padrão foram carregados.';
}

function consultarCNPJ() {
  const cnpjInput = document.getElementById('cnpj-input');
  const fileInput = document.getElementById('file-upload');
  resultados = [];
  listaDiv.innerHTML = '';
  let cnpjs = [];

  if (fileInput.files.length > 0) {
    const file = fileInput.files[0];
    const ext = file.name.split('.').pop().toLowerCase();
    const reader = new FileReader();

    reader.onload = function(e) {
      const content = e.target.result;
      try {
        if (ext === 'xlsx') {
          const wb = XLSX.read(content, { type: 'binary' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(ws, { defval: "" });
          const coluna = Object.keys(json[0] || {}).find(col => col.toLowerCase().includes("cnpj"));
          if (!coluna) {
            alert("Coluna 'CNPJ' não encontrada no arquivo Excel.");
            return;
          }
          cnpjs = json.map(row => row[coluna]).filter(val => val);
        } else {
          const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
          if (ext === 'csv' && lines[0].toLowerCase().includes("cnpj")) {
            const headers = lines[0].split(',');
            const idx = headers.findIndex(h => h.toLowerCase().includes("cnpj"));
            if (idx === -1) {
              alert("Coluna 'CNPJ' não encontrada no CSV.");
              return;
            }
            cnpjs = lines.slice(1).map(line => line.split(',')[idx]).filter(Boolean);
          } else {
            cnpjs = lines;
          }
        }
      } catch (err) {
        alert("Erro ao processar o arquivo. Verifique se ele está em formato válido.");
        console.error(err);
        return;
      }
      iniciarConsultaComAnimacao(cnpjs);
      cnpjInput.value = '';
      fileInput.value = '';
      document.getElementById('file-name-display').textContent = 'Selecionar arquivo (.xlsx, .csv, .txt)';
    };

    if (ext === 'xlsx') reader.readAsBinaryString(file);
    else reader.readAsText(file);
  } else {
    cnpjs = cnpjInput.value.split('\n').map(l => l.trim()).filter(Boolean);
    iniciarConsultaComAnimacao(cnpjs);
    cnpjInput.value = '';
  }
}

function iniciarConsultaComAnimacao(cnpjs) {
  if (!cnpjs.length) {
    alert("Nenhum CNPJ encontrado.");
    return;
  }
  document.querySelector('.container').classList.replace('somente-esquerda', 'com-dos-paineis');
  resultados = [];
  listaDiv.innerHTML = '';
  document.getElementById('progress-bar').style.width = '0%';
  document.getElementById('cnpj-atual').textContent = '-';
  document.getElementById('ja-feito').textContent = '0';
  document.getElementById('faltam').textContent = cnpjs.length;
  document.getElementById('tempo-restante').textContent = '-';
  document.getElementById('tentativa-atual').textContent = '1';
  document.getElementById('results-summary').hidden = true;
  document.getElementById('result-filters').hidden = true;
  document.getElementById('result-search').value = '';
  document.getElementById('result-status').value = 'todos';

  // Garante que o painel esteja expandido ao iniciar
  const content = document.getElementById('progress-content');
  const chevron = document.getElementById('chevron-icon');
  content.classList.remove('hidden');
  chevron.classList.remove('rotated');
  document.getElementById('progress-toggle').setAttribute('aria-expanded', 'true');

  consultarComRetries(cnpjs, 3, 1000).then(res => {
    resultados = res;
    atualizarUI(res.length, res.length, 'Concluído', Date.now(), 1);
    atualizarResumoResultados();
    redesenharResultados();
    
    // Recolhe o painel pouco após concluir.
    setTimeout(() => {
      content.classList.add('hidden');
      chevron.classList.add('rotated');
      document.getElementById('progress-toggle').setAttribute('aria-expanded', 'false');
    }, 500);
  });
}

function baixarResultado() {
  if (!resultados.length) {
    alert("Nenhum resultado para baixar.");
    return;
  }
  const campos = obterCamposSelecionados();
  if (!campos.length) {
    alert("Selecione ao menos um campo para baixar os resultados.");
    return;
  }
  const temErros = resultados.some(item => item.erro);
  const colunas = obterChavesExportacao(campos);
  let colunaErro = 'erro';
  if (temErros && !campos.includes('erro')) {
    let sufixoErro = 1;
    while (colunas.includes(colunaErro)) colunaErro = `erro_consulta_${sufixoErro++}`;
    colunas.push(colunaErro);
  }
  const dadosExportados = resultados.map(item => {
    const linha = {};
    campos.forEach((campo, indice) => {
      linha[colunas[indice]] = normalizarValorExportacao(obterValorCampo(item, campo));
    });
    if (temErros && item.erro) linha[colunaErro] = item.erro;
    return linha;
  });
  const ws = XLSX.utils.json_to_sheet(dadosExportados, { header: colunas });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Resultados");
  XLSX.writeFile(wb, "resultado_cnpj.xlsx");
}

function obterChavesExportacao(campos) {
  const chavesAuxiliares = {
    cnpj_consultado: 'cnpj',
    endereco_completo: 'endereco',
    situacao_cadastral_descricao: 'situacao_cadastral'
  };
  const chavesUsadas = new Set();
  return campos.map(campo => {
    const ehCampoApi = campo.startsWith('api:');
    const chaveBase = ehCampoApi ? campo.slice(4) : chavesAuxiliares[campo] || campo;
    let chave = chaveBase;
    if (chavesUsadas.has(chave)) chave = `${ehCampoApi ? 'api' : 'consulta'}_${chaveBase}`;
    let sufixo = 2;
    while (chavesUsadas.has(chave)) chave = `${chaveBase}_${sufixo++}`;
    chavesUsadas.add(chave);
    return chave;
  });
}

function obterValorCampo(item, campo) {
  if (campo.startsWith('api:')) {
    const chaveApi = campo.slice(4);
    const valor = item.apiData ? item.apiData[chaveApi] : undefined;
    if ((chaveApi === 'razao_social' || chaveApi === 'nome_fantasia') && !valor) return 'Não informado';
    return valor;
  }
  return item[campo];
}

function normalizarValorExportacao(valor) {
  if (valor === null || valor === undefined) return '';
  return typeof valor === 'object' ? JSON.stringify(valor) : valor;
}

function formatarValorExibicao(campo, valor) {
  if (valor === null || valor === undefined || valor === '') return valor;
  const nomeCampo = campo.startsWith('api:') ? campo.slice(4) : campo;
  const texto = String(valor);

  if (nomeCampo === 'capital_social') {
    const numero = typeof valor === 'number' ? valor : Number(texto);
    return Number.isFinite(numero)
      ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numero)
      : valor;
  }

  if (nomeCampo === 'cep') {
    const digitos = texto.replace(/\D/g, '');
    if (/^\d{1,8}$/.test(digitos)) {
      const cep = digitos.padStart(8, '0');
      return `${cep.slice(0, 5)}-${cep.slice(5)}`;
    }
  }

  if (['ddd_telefone_1', 'ddd_telefone_2', 'ddd_fax'].includes(nomeCampo)) {
    let digitos = texto.replace(/\D/g, '');
    let codigoPais = '';
    if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) {
      digitos = digitos.slice(2);
      codigoPais = '+55 ';
    }
    if (digitos.length === 10) {
      return `${codigoPais}(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    }
    if (digitos.length === 11) {
      return `${codigoPais}(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
    }
  }

  if (nomeCampo.startsWith('data_')) {
    const data = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(texto);
    if (data) return `${data[3]}/${data[2]}/${data[1]}`;
  }

  return valor;
}

function formatarEndereco(data) {
  const limpar = valor => valor === null || valor === undefined ? '' : String(valor).trim();
  const logradouro = [data.descricao_tipo_de_logradouro, data.logradouro]
    .map(limpar)
    .filter(Boolean)
    .join(' ');
  const numero = limpar(data.numero);
  const via = [logradouro, numero].filter(Boolean).join(', ');
  const complemento = limpar(data.complemento);
  const bairro = limpar(data.bairro);
  const municipioUf = [data.municipio, data.uf].map(limpar).filter(Boolean).join(' - ');
  const cep = limpar(data.cep);

  return [
    [via, complemento, bairro].filter(Boolean).join(', '),
    municipioUf,
    cep
  ].filter(Boolean).join(', ');
}

function normalizarCNPJ(cnpj) {
  return String(cnpj).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function calcularDigitoCNPJ(base, pesos) {
  const soma = Array.from(base).reduce((total, caractere, indice) =>
    total + (caractere.charCodeAt(0) - 48) * pesos[indice], 0
  );
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

function validarCNPJ(cnpj) {
  const normalizado = normalizarCNPJ(cnpj);
  if (!/^[A-Z0-9]{12}\d{2}$/.test(normalizado) || /^([A-Z0-9])\1{13}$/.test(normalizado)) {
    return false;
  }

  const pesosPrimeiroDigito = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const pesosSegundoDigito = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const base = normalizado.slice(0, 12);
  const primeiroDigito = calcularDigitoCNPJ(base, pesosPrimeiroDigito);
  const segundoDigito = calcularDigitoCNPJ(`${base}${primeiroDigito}`, pesosSegundoDigito);

  return normalizado.endsWith(`${primeiroDigito}${segundoDigito}`);
}

async function buscarDadosCNPJ(url) {
  let resposta;
  try {
    resposta = await fetch(url);
  } catch (erro) {
    erro.tipo = 'conexao';
    erro.retryable = true;
    throw erro;
  }

  if (!resposta.ok) {
    let mensagem = resposta.status === 404
      ? 'CNPJ não encontrado na base consultada.'
      : `A API respondeu com erro HTTP ${resposta.status}.`;

    if (resposta.status !== 404) {
      const corpo = await resposta.text();
      if (corpo) {
        try {
          const detalhes = JSON.parse(corpo);
          if (detalhes && typeof detalhes.message === 'string') mensagem = detalhes.message;
          else mensagem = `${mensagem} ${corpo}`;
        } catch {
          mensagem = `${mensagem} ${corpo}`;
        }
      }
    }

    const erro = new Error(mensagem);
    erro.status = resposta.status;
    erro.retryable = resposta.status === 408 || resposta.status === 429 || resposta.status >= 500;
    throw erro;
  }

  try {
    const dados = await resposta.json();
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
      const erro = new Error('A API retornou um formato de dados inválido.');
      erro.tipo = 'resposta_invalida';
      erro.retryable = true;
      throw erro;
    }
    return dados;
  } catch (erro) {
    erro.tipo = 'resposta_invalida';
    erro.retryable = true;
    throw erro;
  }
}

function formatarTempo(s) {
  if (!isFinite(s)) return "Calculando...";
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m} min ${sec} s`;
}

async function consultarComRetries(cnpjs, maxT, atraso) {
  let pend = [...cnpjs];
  resultados = [];
  let tent = 1;
  const total = cnpjs.length;
  const inicio = Date.now();
  const errosPorCNPJ = new Map();

  while (pend.length && tent <= maxT) {
    document.getElementById('tentativa-atual').textContent = tent;
    const erros = [];

    for (const raw of pend) {
      const clean = normalizarCNPJ(raw);
      if (!validarCNPJ(clean)) {
        const item = {
          cnpj_consultado: raw,
          status: 'invalido',
          erro: 'CNPJ inválido: confira o formato e os dígitos verificadores.'
        };
        resultados.unshift(item);
        renderizarResultado(item);
        atualizarUI(resultados.length, total, raw, inicio, tent);
        continue;
      }

      try {
        const data = await buscarDadosCNPJ(`https://brasilapi.com.br/api/cnpj/v1/${clean}`);
        registrarCamposDaAPI(data);
        const idxExist = resultados.findIndex(r => r.cnpj_consultado === raw);
        if (idxExist > -1) resultados.splice(idxExist, 1);
        const item = {
          apiData: data,
          cnpj_consultado: raw,
          endereco_completo: formatarEndereco(data),
          situacao_cadastral_descricao: data.descricao_situacao_cadastral || 'Desconhecido',
          status: 'encontrado'
        };
        resultados.unshift(item);
        renderizarResultado(item);
      } catch (erro) {
        if (erro.status === 404) {
          const item = {
            cnpj_consultado: raw,
            status: 'nao_encontrado',
            erro: 'CNPJ não encontrado na base consultada.'
          };
          resultados.unshift(item);
          renderizarResultado(item);
        } else if (erro.status && !erro.retryable) {
          const item = {
            cnpj_consultado: raw,
            status: 'falha',
            erro: `Falha da API (HTTP ${erro.status}): ${erro.message}`
          };
          resultados.unshift(item);
          renderizarResultado(item);
        } else {
          erros.push(raw);
          errosPorCNPJ.set(raw, erro);
        }
      }

      atualizarUI(resultados.length + erros.length, total, raw, inicio, tent);
      await new Promise(r => setTimeout(r, 300));
    }

    pend = erros;
    if (pend.length && tent < maxT) {
      await new Promise(r => setTimeout(r, atraso));
      tent++;
    } else {
      pend.forEach(cnpj => {
        const item = {
          cnpj_consultado: cnpj,
          status: 'falha',
          erro: obterMensagemFalha(errosPorCNPJ.get(cnpj), maxT)
        };
        resultados.unshift(item);
        renderizarResultado(item);
      });
      break;
    }
  }
  return resultados;
}

function obterMensagemFalha(erro, tentativas) {
  if (erro && erro.status === 429) {
    return `Limite de consultas atingido após ${tentativas} tentativas. Tente novamente mais tarde.`;
  }
  if (erro && (erro.status === 408 || erro.status >= 500)) {
    return `Serviço temporariamente indisponível após ${tentativas} tentativas.`;
  }
  if (erro && erro.tipo === 'resposta_invalida') {
    return `A API retornou uma resposta inválida após ${tentativas} tentativas.`;
  }
  return `Falha de conexão após ${tentativas} tentativas. Verifique sua internet e tente novamente.`;
}

function registrarCamposDaAPI(data) {
  let camposNovosEncontrados = false;
  Object.keys(data).forEach(nomeCampo => {
    const campo = `api:${nomeCampo}`;
    if (!camposDisponiveis.has(campo)) {
      camposDisponiveis.set(campo, obterRotuloCampo(campo));
      if (selecionarNovosCampos) camposSelecionados.add(campo);
      camposNovosEncontrados = true;
    }
  });

  if (camposNovosEncontrados) {
    renderizarOpcoesCampos();
    if (selecionarNovosCampos) salvarPreferenciasCampos();
    redesenharResultados();
  }
}

function atualizarUI(feitos, total, atual, inicio, tentAtual) {
  document.getElementById('cnpj-atual').textContent = atual;
  document.getElementById('ja-feito').textContent = feitos;
  document.getElementById('faltam').textContent = total - feitos;
  const decorrido = (Date.now() - inicio) / 1000;
  const porCNPJ = feitos > 0 ? decorrido / feitos : 0;
  document.getElementById('tempo-restante').textContent = formatarTempo(porCNPJ * (total - feitos));
  document.getElementById('tentativa-atual').textContent = tentAtual;
  document.getElementById('progress-bar').style.width = `${(feitos / total) * 100}%`;
}

function atualizarResumoResultados() {
  const contagens = {
    encontrado: 0,
    nao_encontrado: 0,
    invalido: 0,
    falha: 0
  };
  resultados.forEach(item => {
    const status = item.status || (item.erro ? 'falha' : 'encontrado');
    if (Object.prototype.hasOwnProperty.call(contagens, status)) contagens[status]++;
  });

  document.getElementById('summary-processed').textContent = resultados.length;
  document.getElementById('summary-found').textContent = contagens.encontrado;
  document.getElementById('summary-not-found').textContent = contagens.nao_encontrado;
  document.getElementById('summary-invalid').textContent = contagens.invalido;
  document.getElementById('summary-failed').textContent = contagens.falha;
  document.getElementById('results-summary').hidden = false;
  document.getElementById('result-filters').hidden = false;
}

function normalizarTextoBusca(texto) {
  return String(texto === null || texto === undefined ? '' : texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

function obterTextoPesquisavel(valor) {
  if (valor === null || valor === undefined) return '';
  if (Array.isArray(valor)) return valor.map(obterTextoPesquisavel).join(' ');
  if (typeof valor === 'object') {
    return Object.entries(valor)
      .map(([chave, item]) => `${chave} ${obterTextoPesquisavel(item)}`)
      .join(' ');
  }
  return String(valor);
}

function obterStatusResultado(item) {
  return item.status || (item.erro ? 'falha' : 'encontrado');
}

function resultadoCorrespondeBusca(item, busca) {
  if (!busca) return true;
  const cnpjNormalizado = normalizarCNPJ(item.cnpj_consultado);
  const texto = normalizarTextoBusca(`${obterTextoPesquisavel(item)} ${cnpjNormalizado}`);
  return texto.includes(busca);
}

function renderizarResultado(item) {
  const div = document.createElement('div');
  div.className = 'result-item';
  if (item.erro) {
    if (camposSelecionados.has('cnpj_consultado')) {
      div.appendChild(criarLinhaResultado('CNPJ consultado', item.cnpj_consultado, true));
    }
    div.appendChild(criarLinhaResultado('Erro', item.erro, false, true));
  } else {
    const camposExibidos = obterCamposSelecionados();
    camposExibidos.forEach(campo => {
      const valor = obterValorCampo(item, campo);
      div.appendChild(criarLinhaResultado(
        obterRotuloCampo(campo),
        formatarValorExibicao(campo, valor),
        true,
        false,
        valor
      ));
    });
    if (!camposExibidos.length) {
      const vazio = document.createElement('p');
      vazio.className = 'field-help';
      vazio.textContent = 'Nenhum campo selecionado para exibição.';
      div.appendChild(vazio);
    }
  }
  listaDiv.insertBefore(div, listaDiv.firstChild);
}

function criarLinhaResultado(rotulo, valor, permitirCopia, erro, valorParaCopiar = valor) {
  const linha = document.createElement('div');
  linha.className = 'result-row';
  const label = document.createElement('strong');
  const quantidade = Array.isArray(valor) ? ` (${valor.length})` : '';
  label.textContent = `${rotulo}${quantidade}:`;
  const conteudo = document.createElement('div');
  conteudo.className = erro ? 'error' : 'value';
  if (erro) {
    conteudo.textContent = String(valor);
  } else if (valor === null || valor === undefined || valor === '') {
    conteudo.textContent = '-';
  } else if (Array.isArray(valor)) {
    if (valor.length) conteudo.appendChild(criarListaMultivalor(valor, rotulo));
    else {
      conteudo.classList.add('value-empty');
      conteudo.textContent = 'Nenhum registro informado.';
    }
  } else if (typeof valor === 'object') {
    const propriedades = Object.keys(valor);
    if (propriedades.length) conteudo.appendChild(criarListaMultivalor([valor], rotulo));
    else {
      conteudo.classList.add('value-empty');
      conteudo.textContent = 'Nenhum registro informado.';
    }
  } else {
    conteudo.textContent = String(valor);
  }
  linha.append(label, conteudo);

  if (permitirCopia && valor !== null && valor !== undefined && valor !== '') {
    const botaoCopiar = document.createElement('button');
    botaoCopiar.type = 'button';
    botaoCopiar.className = 'copy-icon';
    botaoCopiar.title = 'Copiar';
    botaoCopiar.setAttribute('aria-label', `Copiar ${rotulo}`);
    botaoCopiar.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
    botaoCopiar.addEventListener('click', () => copiarTexto(converterValorParaTexto(valorParaCopiar), botaoCopiar));
    linha.appendChild(botaoCopiar);
  }
  return linha;
}

function criarListaMultivalor(valores, rotulo) {
  const lista = document.createElement('ul');
  lista.className = 'multi-value-list';
  lista.setAttribute('aria-label', `Itens de ${rotulo}`);

  valores.forEach(valor => {
    const item = document.createElement('li');
    item.className = 'multi-value-item';
    const propriedades = valor && typeof valor === 'object'
      ? Array.isArray(valor)
        ? valor.map((itemValor, indice) => [`Item ${indice + 1}`, itemValor])
        : Object.entries(valor)
      : [];

    if (!propriedades.length) {
      item.classList.add('multi-value-scalar');
      item.textContent = valor === null || valor === undefined || valor === ''
        ? '-'
        : typeof valor === 'object' ? converterValorParaTexto(valor) : String(valor);
    } else {
      propriedades.forEach(([chave, itemValor]) => {
        const campo = document.createElement('div');
        campo.className = 'multi-value-field';
        const nome = document.createElement('span');
        nome.className = 'multi-value-label';
        nome.textContent = obterRotuloPropriedade(chave);
        const conteudo = document.createElement('span');
        conteudo.className = 'multi-value-text';
        conteudo.textContent = itemValor === null || itemValor === undefined || itemValor === ''
          ? '-'
          : typeof itemValor === 'object' ? converterValorParaTexto(itemValor) : String(itemValor);
        campo.append(nome, conteudo);
        item.appendChild(campo);
      });
    }

    lista.appendChild(item);
  });

  return lista;
}

function obterRotuloPropriedade(propriedade) {
  const rotulos = {
    codigo: 'Código',
    descricao: 'Descrição',
    cnpj: 'CNPJ',
    cpf: 'CPF',
    razao_social: 'Razão social',
    nome_fantasia: 'Nome fantasia'
  };
  const chave = propriedade.toLocaleLowerCase('pt-BR');
  return rotulos[chave] || propriedade
    .replace(/_/g, ' ')
    .replace(/\b\w/g, letra => letra.toUpperCase());
}

function converterValorParaTexto(valor) {
  return typeof valor === 'object' ? JSON.stringify(valor, null, 2) : String(valor);
}

function redesenharResultados() {
  listaDiv.innerHTML = '';
  if (!resultados.length) {
    document.getElementById('result-visible-count').textContent = '';
    return;
  }

  const busca = normalizarTextoBusca(document.getElementById('result-search').value);
  const statusSelecionado = document.getElementById('result-status').value;
  const filtrados = resultados.filter(item =>
    (statusSelecionado === 'todos' || obterStatusResultado(item) === statusSelecionado) &&
    resultadoCorrespondeBusca(item, busca)
  );
  const contagem = document.getElementById('result-visible-count');
  contagem.textContent = filtrados.length === resultados.length
    ? `${resultados.length} ${resultados.length === 1 ? 'resultado' : 'resultados'}`
    : `${filtrados.length} de ${resultados.length} resultados`;

  if (!filtrados.length) {
    const vazio = document.createElement('p');
    vazio.className = 'results-empty';
    vazio.textContent = 'Nenhum resultado corresponde aos filtros atuais.';
    listaDiv.appendChild(vazio);
    return;
  }

  filtrados.slice().reverse().forEach(renderizarResultado);
}

function copiarTexto(texto, elemento) {
  navigator.clipboard.writeText(texto).then(() => {
    // Feedback visual no ícone
    if (elemento) {
      elemento.classList.add('copied');
      setTimeout(() => {
        elemento.classList.remove('copied');
      }, 1500);
    }
    
    // Mostrar tooltip de confirmação
    mostrarTooltip('Copiado!', elemento);
  }).catch(err => {
    console.error('Erro ao copiar:', err);
    mostrarTooltip('Erro ao copiar', elemento);
  });
}

function mostrarTooltip(mensagem, elemento) {
  // Remove tooltip existente se houver
  const tooltipExistente = document.querySelector('.copy-tooltip');
  if (tooltipExistente) {
    tooltipExistente.remove();
  }

  // Cria novo tooltip
  const tooltip = document.createElement('div');
  tooltip.className = 'copy-tooltip';
  tooltip.textContent = mensagem;
  document.body.appendChild(tooltip);

  // Posiciona o tooltip próximo ao elemento clicado
  if (elemento) {
    const rect = elemento.getBoundingClientRect();
    tooltip.style.left = Math.max(10, rect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
    tooltip.style.top = (rect.top - tooltip.offsetHeight - 10) + 'px';
  } else {
    // Posição padrão (centro superior da tela)
    tooltip.style.left = '50%';
    tooltip.style.top = '80px';
    tooltip.style.transform = 'translateX(-50%)';
  }

  // Anima para mostrar
  requestAnimationFrame(() => {
    tooltip.classList.add('show');
  });

  // Remove após 2 segundos
  setTimeout(() => {
    tooltip.classList.remove('show');
    setTimeout(() => tooltip.remove(), 300);
  }, 2000);
}

document.getElementById('cnpj-input').addEventListener('keydown', function(event) {
  const valor = this.value.trim();
  if (event.key === 'Enter' && !event.shiftKey && valor !== "") {
    event.preventDefault();
    document.getElementById('consultar-btn').click();
  }
});
