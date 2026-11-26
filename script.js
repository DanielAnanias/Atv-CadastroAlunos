// ===== Elementos da página =====
const form = document.getElementById("form-aluno");
const campos = {
  nome: document.getElementById("nome"),
  email: document.getElementById("email"),
  nascimento: document.getElementById("nascimento"),
  curso: document.getElementById("curso"),
};
const mensagem = document.getElementById("mensagem");
const lista = document.getElementById("lista-alunos");
const contador = document.getElementById("contador");
const filtroCurso = document.getElementById("filtro-curso");
const novoCursoInput = document.getElementById("novo-curso");
const btnCurso = document.getElementById("btn-curso");
const msgCurso = document.getElementById("msg-curso");

// ===== Dados =====
// Alunos e cursos ficam salvos no navegador (localStorage) para não sumirem ao recarregar.
const CURSOS_PADRAO = [
  "Administração",
  "Análise e Desenvolvimento de Sistemas",
  "Ciência da Computação",
  "Engenharia de Software",
  "Sistemas de Informação",
];

let alunos = carregarAlunos();
let cursos = carregarCursos();

function carregarCursos() {
  try {
    const salvos = JSON.parse(localStorage.getItem("cursos"));
    if (Array.isArray(salvos) && salvos.length > 0) return salvos;
  } catch (erro) {
    // Se não conseguir ler, usa a lista padrão.
  }
  return CURSOS_PADRAO.slice();
}

function salvarCursos() {
  try {
    localStorage.setItem("cursos", JSON.stringify(cursos));
  } catch (erro) {
    // Se o navegador bloquear o armazenamento, os cursos ficam apenas em memória.
  }
}

function carregarAlunos() {
  try {
    return JSON.parse(localStorage.getItem("alunos")) || [];
  } catch (erro) {
    return [];
  }
}

function salvarAlunos() {
  try {
    localStorage.setItem("alunos", JSON.stringify(alunos));
  } catch (erro) {
    // Se o navegador bloquear o armazenamento, o sistema continua funcionando em memória.
  }
}

// ===== Validações =====
function validarNome(nome) {
  const texto = nome.trim();
  if (texto === "") return "Informe o nome do aluno.";
  if (texto.length < 3) return "O nome deve ter pelo menos 3 caracteres.";
  if (!/^[A-Za-zÀ-ÿ\s'.-]+$/.test(texto)) return "O nome deve conter apenas letras.";
  if (texto.split(/\s+/).length < 2) return "Informe nome e sobrenome.";
  return "";
}

function validarEmail(email) {
  const texto = email.trim().toLowerCase();
  if (texto === "") return "Informe o e-mail.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(texto)) return "Digite um e-mail válido, como nome@email.com.";
  if (alunos.some((aluno) => aluno.email === texto)) return "Este e-mail já está cadastrado.";
  return "";
}

function validarNascimento(valor) {
  if (valor === "") return "Informe a data de nascimento.";
  const nascimento = new Date(valor + "T00:00:00");
  const hoje = new Date();
  if (nascimento > hoje) return "A data de nascimento não pode estar no futuro.";
  if (calcularIdade(valor) < 16) return "O aluno deve ter pelo menos 16 anos.";
  if (calcularIdade(valor) > 120) return "Verifique a data de nascimento.";
  return "";
}

function validarCurso(curso) {
  return curso === "" ? "Selecione um curso." : "";
}

function calcularIdade(valor) {
  const nascimento = new Date(valor + "T00:00:00");
  const hoje = new Date();
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const aindaNaoFezAniversario =
    hoje.getMonth() < nascimento.getMonth() ||
    (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate());
  if (aindaNaoFezAniversario) idade--;
  return idade;
}

// ===== Exibição de erros =====
function mostrarErro(campo, texto) {
  document.getElementById("erro-" + campo).textContent = texto;
  campos[campo].classList.toggle("invalido", texto !== "");
}

function limparErros() {
  Object.keys(campos).forEach((campo) => mostrarErro(campo, ""));
}

// ===== Cadastro =====
form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  mensagem.textContent = "";
  mensagem.className = "mensagem";

  const erros = {
    nome: validarNome(campos.nome.value),
    email: validarEmail(campos.email.value),
    nascimento: validarNascimento(campos.nascimento.value),
    curso: validarCurso(campos.curso.value),
  };

  let temErro = false;
  Object.keys(erros).forEach((campo) => {
    mostrarErro(campo, erros[campo]);
    if (erros[campo] !== "") temErro = true;
  });

  if (temErro) {
    // Leva o foco para o primeiro campo com problema.
    const primeiro = Object.keys(erros).find((campo) => erros[campo] !== "");
    campos[primeiro].focus();
    return;
  }

  alunos.push({
    id: Date.now(),
    nome: campos.nome.value.trim(),
    email: campos.email.value.trim().toLowerCase(),
    nascimento: campos.nascimento.value,
    curso: campos.curso.value,
  });

  salvarAlunos();
  form.reset();
  limparErros();
  renderizarLista();

  mensagem.textContent = "Aluno cadastrado com sucesso!";
  mensagem.classList.add("ok");
});

// Remove a mensagem de erro assim que o usuário volta a digitar no campo.
Object.keys(campos).forEach((campo) => {
  campos[campo].addEventListener("input", () => mostrarErro(campo, ""));
});

// ===== Cursos =====
function preencherSelect(select, textoPadrao) {
  const valorAtual = select.value;
  select.innerHTML = "";

  const opcaoPadrao = document.createElement("option");
  opcaoPadrao.value = "";
  opcaoPadrao.textContent = textoPadrao;
  select.appendChild(opcaoPadrao);

  cursos.forEach((curso) => {
    const opcao = document.createElement("option");
    opcao.value = curso;
    opcao.textContent = curso;
    select.appendChild(opcao);
  });

  select.value = valorAtual; // mantém a seleção anterior, se ela ainda existir
}

function renderizarCursos() {
  preencherSelect(campos.curso, "Selecione um curso");
  preencherSelect(filtroCurso, "Todos os cursos");
}

function validarNovoCurso(nome) {
  if (nome === "") return "Digite o nome do curso.";
  if (nome.length < 3) return "O nome do curso deve ter pelo menos 3 caracteres.";
  if (nome.length > 60) return "O nome do curso deve ter no máximo 60 caracteres.";
  if (!/^[A-Za-zÀ-ÿ0-9\s'.,&()-]+$/.test(nome)) return "Use apenas letras, números e espaços.";
  const repetido = cursos.some(
    (curso) => curso.localeCompare(nome, "pt-BR", { sensitivity: "base" }) === 0
  );
  if (repetido) return "Este curso já está cadastrado.";
  return "";
}

function mostrarMsgCurso(texto, tipo) {
  msgCurso.textContent = texto;
  msgCurso.className = "msg-curso " + tipo;
  novoCursoInput.classList.toggle("invalido", tipo === "erro");
}

function adicionarCurso() {
  const nome = novoCursoInput.value.trim().replace(/\s+/g, " ");
  const erro = validarNovoCurso(nome);

  if (erro !== "") {
    mostrarMsgCurso(erro, "erro");
    novoCursoInput.focus();
    return;
  }

  cursos.push(nome);
  cursos.sort((a, b) => a.localeCompare(b, "pt-BR"));
  salvarCursos();
  renderizarCursos();

  campos.curso.value = nome; // já deixa o novo curso selecionado no cadastro
  mostrarErro("curso", "");
  novoCursoInput.value = "";
  mostrarMsgCurso('Curso "' + nome + '" adicionado!', "ok");
}

btnCurso.addEventListener("click", adicionarCurso);

novoCursoInput.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    evento.preventDefault(); // evita enviar o formulário de alunos sem querer
    adicionarCurso();
  }
});

novoCursoInput.addEventListener("input", () => mostrarMsgCurso("", ""));

// ===== Listagem e filtro por curso =====
function formatarData(valor) {
  const [ano, mes, dia] = valor.split("-");
  return dia + "/" + mes + "/" + ano;
}

function renderizarLista() {
  const cursoSelecionado = filtroCurso.value;
  const filtrados = cursoSelecionado
    ? alunos.filter((aluno) => aluno.curso === cursoSelecionado)
    : alunos;

  lista.innerHTML = "";

  if (filtrados.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "vazio";
    vazio.textContent = cursoSelecionado
      ? "Nenhum aluno cadastrado neste curso."
      : "Nenhum aluno cadastrado ainda. Preencha o formulário acima.";
    lista.appendChild(vazio);
  }

  filtrados.forEach((aluno) => {
    const item = document.createElement("li");
    item.className = "aluno";

    const info = document.createElement("div");
    info.className = "aluno-info";

    const nome = document.createElement("strong");
    nome.textContent = aluno.nome;

    const email = document.createElement("span");
    email.textContent = aluno.email;

    const detalhes = document.createElement("span");
    detalhes.textContent =
      aluno.curso + " · " + calcularIdade(aluno.nascimento) + " anos (nasc. " + formatarData(aluno.nascimento) + ")";

    info.append(nome, email, detalhes);

    const botaoRemover = document.createElement("button");
    botaoRemover.type = "button";
    botaoRemover.className = "remover";
    botaoRemover.textContent = "Remover";
    botaoRemover.addEventListener("click", () => removerAluno(aluno.id));

    item.append(info, botaoRemover);
    lista.appendChild(item);
  });

  const total = filtrados.length;
  contador.textContent = total + (total === 1 ? " aluno" : " alunos");
}

function removerAluno(id) {
  alunos = alunos.filter((aluno) => aluno.id !== id);
  salvarAlunos();
  renderizarLista();
}

filtroCurso.addEventListener("change", renderizarLista);

// ===== Início =====
renderizarCursos();
renderizarLista();