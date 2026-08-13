// =========================================================
// CONTROLE DE INSTRUÇÕES
// SCRIPT PRINCIPAL
// =========================================================

let instrucoes = [];


// =========================================================
// INICIALIZAÇÃO
// =========================================================

document.addEventListener("DOMContentLoaded", () => {

    carregarDashboard();
    carregarInstrucoes();
    carregarAgenda();

});


// =========================================================
// NAVEGAÇÃO
// =========================================================

function mostrarPagina(pagina) {

    const paginas = document.querySelectorAll(".pagina");

    paginas.forEach(item => {
        item.classList.add("hidden");
    });


    const paginaSelecionada =
        document.getElementById(pagina);

    if (paginaSelecionada) {
        paginaSelecionada.classList.remove("hidden");
    }


    const botoes =
        document.querySelectorAll(".menu-item");

    botoes.forEach(botao => {
        botao.classList.remove("active");
    });


    botoes.forEach(botao => {

        const texto =
            botao.textContent
                .trim()
                .toLowerCase();


        if (
            (pagina === "dashboard" &&
                texto.includes("dashboard")) ||

            (pagina === "instrucoes" &&
                texto.includes("instruções")) ||

            (pagina === "agenda" &&
                texto.includes("agenda"))
        ) {

            botao.classList.add("active");

        }

    });


    const titulo =
        document.getElementById("tituloPagina");

    const subtitulo =
        document.getElementById("subtituloPagina");


    if (pagina === "dashboard") {

        titulo.textContent =
            "Dashboard";

        subtitulo.textContent =
            "Visão geral das instruções";

    }


    if (pagina === "instrucoes") {

        titulo.textContent =
            "Instruções";

        subtitulo.textContent =
            "Gerencie todas as instruções cadastradas";

    }


    if (pagina === "agenda") {

        titulo.textContent =
            "Agenda";

        subtitulo.textContent =
            "Instruções programadas";

    }


    if (pagina === "dashboard") {
        carregarDashboard();
    }


    if (pagina === "instrucoes") {
        carregarInstrucoes();
    }


    if (pagina === "agenda") {
        carregarAgenda();
    }

}


// =========================================================
// DASHBOARD
// =========================================================

async function carregarDashboard() {

    try {

        const resposta =
            await fetch("/api/dashboard");


        if (!resposta.ok) {

            throw new Error(
                "Erro ao carregar dashboard"
            );

        }


        const dados =
            await resposta.json();


        document.getElementById("total")
            .textContent = dados.total || 0;


        document.getElementById("agendadas")
            .textContent = dados.agendadas || 0;


        document.getElementById("realizadas")
            .textContent = dados.realizadas || 0;


        document.getElementById("canceladas")
            .textContent = dados.canceladas || 0;


        carregarProximasInstrucoes();

    } catch (erro) {

        console.error(erro);

    }

}


// =========================================================
// CARREGAR INSTRUÇÕES
// =========================================================

async function carregarInstrucoes() {

    try {

        const buscaElemento =
            document.getElementById("busca");

        const categoriaElemento =
            document.getElementById("categoria");

        const statusElemento =
            document.getElementById("statusFiltro");


        const busca =
            buscaElemento
                ? buscaElemento.value.trim()
                : "";


        const categoria =
            categoriaElemento
                ? categoriaElemento.value
                : "";


        const status =
            statusElemento
                ? statusElemento.value
                : "";


        const parametros =
            new URLSearchParams();


        if (busca) {
            parametros.append(
                "busca",
                busca
            );
        }


        if (categoria) {
            parametros.append(
                "categoria",
                categoria
            );
        }


        if (status) {
            parametros.append(
                "status",
                status
            );
        }


        const url =
            `/api/instrucoes?${parametros.toString()}`;


        const resposta =
            await fetch(url);


        if (!resposta.ok) {

            throw new Error(
                "Erro ao carregar instruções"
            );

        }


        instrucoes =
            await resposta.json();


        renderizarInstrucoes(
            instrucoes
        );


    } catch (erro) {

        console.error(erro);

        mostrarErroLista(
            "Não foi possível carregar as instruções."
        );

    }

}


// =========================================================
// RENDERIZAR INSTRUÇÕES
// =========================================================

function renderizarInstrucoes(lista) {

    const container =
        document.getElementById(
            "listaCompleta"
        );


    if (!container) {
        return;
    }


    if (!lista.length) {

        container.innerHTML = `

            <div class="vazio">

                Nenhuma instrução encontrada.

            </div>

        `;

        return;

    }


    container.innerHTML =
        lista.map(
            instrucao =>
                criarCardInstrucao(
                    instrucao
                )
        ).join("");

}


// =========================================================
// CRIAR CARD
// =========================================================

function criarCardInstrucao(instrucao) {

    const categoria =
        instrucao.categoria ||
        "Sem categoria";


    const status =
        instrucao.status ||
        "Agendada";


    const classeStatus =
        status
            .toLowerCase()
            .normalize("NFD")
            .replace(
                /[\u0300-\u036f]/g,
                ""
            );


    const data =
        formatarData(
            instrucao.data
        );


    const horario =
        instrucao.horario
            ? `🕐 ${instrucao.horario}`
            : "";


    const local =
        instrucao.local
            ? `📍 ${escaparHTML(instrucao.local)}`
            : "";


    const instrutor =
        instrucao.instrutor
            ? `👤 ${escaparHTML(instrucao.instrutor)}`
            : "";


    const descricao =
        instrucao.descricao
            ? `
                <div class="descricao">
                    ${escaparHTML(
                        instrucao.descricao
                    )}
                </div>
            `
            : "";


    return `

        <div
            class="instrucao-card"
            data-id="${instrucao.id}"
        >

            <div class="instrucao-info">

                <div class="instrucao-top">

                    <span class="categoria">

                        ${escaparHTML(categoria)}

                    </span>


                    <span
                        class="status ${classeStatus}"
                    >

                        ${escaparHTML(status)}

                    </span>

                </div>


                <h3>

                    ${escaparHTML(
                        instrucao.titulo
                    )}

                </h3>


                <div class="dados">

                    <span>
                        📅 ${data}
                    </span>

                    ${horario
                        ? `<span>${horario}</span>`
                        : ""
                    }

                    ${local
                        ? `<span>${local}</span>`
                        : ""
                    }

                    ${instrutor
                        ? `<span>${instrutor}</span>`
                        : ""
                    }

                </div>


                ${descricao}

            </div>


            <div class="acoes">

                <button
                    title="Editar"
                    onclick="editarInstrucao(${instrucao.id})"
                >
                    ✎
                </button>


                <button
                    title="Duplicar"
                    onclick="duplicarInstrucao(${instrucao.id})"
                >
                    ⧉
                </button>


                <button
                    class="danger"
                    title="Excluir"
                    onclick="excluirInstrucao(${instrucao.id})"
                >
                    🗑
                </button>

            </div>

        </div>

    `;

}


// =========================================================
// PRÓXIMAS INSTRUÇÕES
// =========================================================

async function carregarProximasInstrucoes() {

    const container =
        document.getElementById(
            "proximasInstrucoes"
        );


    if (!container) {
        return;
    }


    try {

        const resposta =
            await fetch(
                "/api/instrucoes"
            );


        const lista =
            await resposta.json();


        const futuras =
            lista
                .filter(
                    item =>
                        item.status !== "Cancelada"
                )
                .slice(0, 5);


        if (!futuras.length) {

            container.innerHTML = `

                <div class="vazio">

                    Nenhuma instrução cadastrada.

                </div>

            `;

            return;

        }


        container.innerHTML =
            futuras.map(
                item =>
                    criarCardInstrucao(item)
            ).join("");


    } catch (erro) {

        console.error(erro);

    }

}


// =========================================================
// AGENDA
// =========================================================

async function carregarAgenda() {

    const container =
        document.getElementById(
            "agendaLista"
        );


    if (!container) {
        return;
    }


    try {

        const resposta =
            await fetch(
                "/api/instrucoes"
            );


        const lista =
            await resposta.json();


        const agenda =
            lista
                .filter(
                    item =>
                        item.status !== "Cancelada"
                );


        if (!agenda.length) {

            container.innerHTML = `

                <div class="vazio">

                    Nenhuma instrução programada.

                </div>

            `;

            return;

        }


        container.innerHTML =
            agenda.map(
                item =>
                    criarCardInstrucao(item)
            ).join("");


    } catch (erro) {

        console.error(erro);

        mostrarErroLista(
            "Não foi possível carregar a agenda."
        );

    }

}


// =========================================================
// ABRIR MODAL
// =========================================================

function abrirModal(id = null) {

    const modal =
        document.getElementById("modal");


    if (!modal) {
        return;
    }


    limparFormulario();


    if (id) {

        const instrucao =
            instrucoes.find(
                item =>
                    Number(item.id) === Number(id)
            );


        if (!instrucao) {
            return;
        }


        document.getElementById(
            "modalTitulo"
        ).textContent =
            "Editar instrução";


        document.getElementById(
            "instrucaoId"
        ).value =
            instrucao.id;


        document.getElementById(
            "titulo"
        ).value =
            instrucao.titulo || "";


        document.getElementById(
            "instrutor"
        ).value =
            instrucao.instrutor || "";


        document.getElementById(
            "categoriaForm"
        ).value =
            instrucao.categoria || "";


        document.getElementById(
            "data"
        ).value =
            instrucao.data || "";


        document.getElementById(
            "horario"
        ).value =
            instrucao.horario || "";


        document.getElementById(
            "local"
        ).value =
            instrucao.local || "";


        document.getElementById(
            "status"
        ).value =
            instrucao.status || "Agendada";


        document.getElementById(
            "descricao"
        ).value =
            instrucao.descricao || "";

    }


    modal.classList.remove("hidden");


    setTimeout(() => {

        document.getElementById(
            "titulo"
        ).focus();

    }, 100);

}


// =========================================================
// EDITAR
// =========================================================

function editarInstrucao(id) {

    abrirModal(id);

}


// =========================================================
// FECHAR MODAL
// =========================================================

function fecharModal() {

    const modal =
        document.getElementById("modal");


    if (modal) {

        modal.classList.add(
            "hidden"
        );

    }

}


// =========================================================
// LIMPAR FORMULÁRIO
// =========================================================

function limparFormulario() {

    const form =
        document.getElementById(
            "formInstrucao"
        );


    if (form) {
        form.reset();
    }


    document.getElementById(
        "instrucaoId"
    ).value = "";


    document.getElementById(
        "modalTitulo"
    ).textContent =
        "Nova instrução";


    document.getElementById(
        "status"
    ).value =
        "Agendada";

}


// =========================================================
// SALVAR INSTRUÇÃO
// =========================================================

document.addEventListener(
    "submit",
    async event => {

        if (
            event.target.id !==
            "formInstrucao"
        ) {

            return;

        }


        event.preventDefault();


        const id =
            document.getElementById(
                "instrucaoId"
            ).value;


        const dados = {

            titulo:
                document.getElementById(
                    "titulo"
                ).value.trim(),


            instrutor:
                document.getElementById(
                    "instrutor"
                ).value.trim(),


            categoria:
                document.getElementById(
                    "categoriaForm"
                ).value,


            data:
                document.getElementById(
                    "data"
                ).value,


            horario:
                document.getElementById(
                    "horario"
                ).value,


            local:
                document.getElementById(
                    "local"
                ).value.trim(),


            status:
                document.getElementById(
                    "status"
                ).value,


            descricao:
                document.getElementById(
                    "descricao"
                ).value.trim()

        };


        try {

            const url =
                id
                    ? `/api/instrucoes/${id}`
                    : "/api/instrucoes";


            const metodo =
                id
                    ? "PUT"
                    : "POST";


            const resposta =
                await fetch(
                    url,
                    {

                        method: metodo,

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(
                                dados
                            )

                    }
                );


            const resultado =
                await resposta.json();


            if (!resposta.ok) {

                throw new Error(
                    resultado.erro ||
                    "Erro ao salvar."
                );

            }


            fecharModal();


            await carregarDashboard();

            await carregarInstrucoes();

            await carregarAgenda();


            mostrarNotificacao(

                id
                    ? "Instrução atualizada com sucesso!"
                    : "Instrução cadastrada com sucesso!"

            );


        } catch (erro) {

            console.error(erro);

            mostrarNotificacao(
                erro.message,
                "erro"
            );

        }

    }
);


// =========================================================
// EXCLUIR
// =========================================================

async function excluirInstrucao(id) {

    const confirmar =
        confirm(
            "Tem certeza que deseja excluir esta instrução?"
        );


    if (!confirmar) {
        return;
    }


    try {

        const resposta =
            await fetch(
                `/api/instrucoes/${id}`,
                {
                    method: "DELETE"
                }
            );


        const resultado =
            await resposta.json();


        if (!resposta.ok) {

            throw new Error(
                resultado.erro ||
                "Erro ao excluir."
            );

        }


        await carregarDashboard();

        await carregarInstrucoes();

        await carregarAgenda();


        mostrarNotificacao(
            "Instrução excluída com sucesso!"
        );


    } catch (erro) {

        console.error(erro);

        mostrarNotificacao(
            erro.message,
            "erro"
        );

    }

}


// =========================================================
// DUPLICAR
// =========================================================

async function duplicarInstrucao(id) {

    try {

        const resposta =
            await fetch(
                `/api/instrucoes/${id}/duplicar`,
                {
                    method: "POST"
                }
            );


        const resultado =
            await resposta.json();


        if (!resposta.ok) {

            throw new Error(
                resultado.erro ||
                "Erro ao duplicar."
            );

        }


        await carregarDashboard();

        await carregarInstrucoes();

        await carregarAgenda();


        mostrarNotificacao(
            "Instrução duplicada com sucesso!"
        );


    } catch (erro) {

        console.error(erro);

        mostrarNotificacao(
            erro.message,
            "erro"
        );

    }

}


// =========================================================
// NOTIFICAÇÃO
// =========================================================

function mostrarNotificacao(
    mensagem,
    tipo = "sucesso"
) {

    const antiga =
        document.querySelector(
            ".notificacao"
        );


    if (antiga) {
        antiga.remove();
    }


    const notificacao =
        document.createElement(
            "div"
        );


    notificacao.className =
        "notificacao";


    if (tipo === "erro") {

        notificacao.classList.add(
            "notificacao-erro"
        );

    }


    notificacao.textContent =
        mensagem;


    document.body.appendChild(
        notificacao
    );


    setTimeout(() => {

        notificacao.classList.add(
            "saindo"
        );


        setTimeout(() => {

            notificacao.remove();

        }, 300);

    }, 2800);

}


// =========================================================
// ERRO DA LISTA
// =========================================================

function mostrarErroLista(
    mensagem
) {

    const containers = [

        document.getElementById(
            "listaCompleta"
        ),

        document.getElementById(
            "agendaLista"
        )

    ];


    containers.forEach(container => {

        if (!container) {
            return;
        }


        container.innerHTML = `

            <div class="vazio">

                ⚠️ ${escaparHTML(mensagem)}

            </div>

        `;

    });

}


// =========================================================
// FORMATAR DATA
// =========================================================

function formatarData(data) {

    if (!data) {
        return "Data não informada";
    }


    const partes =
        data.split("-");


    if (partes.length !== 3) {
        return data;
    }


    return `${partes[2]}/${partes[1]}/${partes[0]}`;

}


// =========================================================
// ESCAPAR HTML
// =========================================================

function escaparHTML(valor) {

    if (
        valor === null ||
        valor === undefined
    ) {

        return "";

    }


    return String(valor)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


// =========================================================
// FECHAR MODAL CLICANDO FORA
// =========================================================

document.addEventListener(
    "click",
    event => {

        const modal =
            document.getElementById(
                "modal"
            );


        if (
            event.target === modal
        ) {

            fecharModal();

        }

    }
);


// =========================================================
// TECLA ESC
// =========================================================

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Escape"
        ) {

            fecharModal();

        }

    }
);


// =========================================================
// ATUALIZAÇÃO AUTOMÁTICA
// =========================================================

setInterval(() => {

    carregarDashboard();

}, 30000);