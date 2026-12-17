
// ==========================================
// ELEMENTOS PRINCIPAIS
// ==========================================

const app = document.querySelector("#app");
const hud = document.querySelector("#hud");


// ==========================================
// ESTADO DO JOGO
// ==========================================

let fi = 0;
let qi = 0;

let keys = 3;
let ps = 0;
let total = 0;

let earned = [];
let cur = [];


// ==========================================
// EMBARALHAR PERGUNTAS E ALTERNATIVAS
// ==========================================

const shuf = (array) => {
    const a = array.slice();

    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [a[i], a[j]] = [a[j], a[i]];
    }

    return a;
};


// ==========================================
// CONTROLE DAS PERGUNTAS UTILIZADAS
// ==========================================

const used = F.map(() => new Set());

function sortear(i) {
    const n = F[i].q.length;

    let p = [...Array(n).keys()]
        .filter(k => !used[i].has(k));

    if (p.length < 4) {
        used[i].clear();
        p = [...Array(n).keys()];
    }

    p = shuf(p).slice(0, 4);

    p.forEach(k => used[i].add(k));

    return p.map(k => F[i].q[k]);
}


// ==========================================
// ATUALIZAR INFORMAÇÕES DO JOGADOR
// ==========================================

function setHud() {
    hud.innerHTML = `
        <span>
            Chaves
            <b aria-label="${keys} de 3">
                ${"●".repeat(keys)}${"○".repeat(3 - keys)}
            </b>
        </span>

        <span>
            Pontos
            <b>${total + ps}</b>
        </span>
    `;
}


// ==========================================
// TELA INICIAL
// ==========================================


function home() {
    fi = 0;
    total = 0;
    earned = [];

    hud.innerHTML = "";

    app.innerHTML = `
        <div class="card">

            <img
                src="assets/images/capa-festas-para.png"
                alt="Ilustração das festas e tradições culturais do Pará"
                class="cover-image"
            >

            <h1>Viagem pelas Festas do Pará</h1>

            <p>
                Percorra quatro festas paraenses,
                responda às perguntas e complete
                seu Álbum de Tradições.
            </p>

            <p>
                Você começa cada fase com 3 chaves.
                Cada acerto vale 10 pontos e cada erro
                gasta uma chave, mas sempre mostra
                a explicação.
                Se as chaves acabarem, é só tentar
                a fase de novo.
                A cada nova partida, as perguntas mudam.
            </p>

            <p class="note">
                Este jogo apresenta festas religiosas
                e populares como patrimônio cultural,
                com respeito a todas as crenças e a quem
                não tem religião.
            </p>

            <button class="btn" id="go">
                Começar a viagem
            </button>

            <button class="btn" id="refs">
                 Fontes e referências
            </button>

        </div>
    `;

    document.querySelector("#go").onclick = () => phase(0);
    document.querySelector("#refs").onclick = referencias;
}


// ==========================================
// INICIAR UMA FASE
// ==========================================

function phase(i) {
    fi = i;
    qi = 0;

    keys = 3;
    ps = 0;

    cur = sortear(i).map(q => ({
        t: q[0],

        o: shuf(
            q[1].map((x, k) => ({
                x,
                r: k === 0
            }))
        ),

        e: q[2]
    }));

    setHud();

    const f = F[i];

    app.innerHTML = `
        <div class="card" style="--c:${f.c}">

            <p class="meta">
                Fase ${i + 1} de ${F.length}
            </p>

            <h2>${f.n}</h2>

            <p>${f.intro}</p>

            <button class="btn" id="go">
                Ver a primeira pergunta
            </button>

        </div>
    `;

    document.querySelector("#go").onclick = ask;
    document.querySelector("#go").focus();
}


// ==========================================
// MOSTRAR PERGUNTA
// ==========================================


function ask() {
    const q = cur[qi];
    const f = F[fi];

    const imagens = [
        "assets/images/cirio.png",
        "assets/images/carimbo.png",
        "assets/images/marujada.png",
        "assets/images/juninas.png"
    ];

    app.innerHTML = `
        <div class="card" style="--c:${f.c}">

            <p class="meta">
                ${f.n} · pergunta ${qi + 1} de ${cur.length}
            </p>

            <div class="bar">
                <i style="width:${qi / cur.length * 100}%"></i>
            </div>

            <img
                src="${imagens[fi]}"
                alt="Ilustração da festa ${f.n}"
                class="question-image"
            >

            <h2 id="q">${q.t}</h2>

            <div class="opts" role="group" aria-labelledby="q">

                ${q.o.map((o, k) => `
                    <button class="opt" data-k="${k}">
                        ${o.x}
                    </button>
                `).join("")}

            </div>

            <div id="fb" aria-live="polite"></div>

        </div>
    `;

    document.querySelectorAll(".opt").forEach(button => {
        button.onclick = () => pick(Number(button.dataset.k));
    });
}



// ==========================================
// VERIFICAR RESPOSTA
// ==========================================

function pick(k) {
    const q = cur[qi];

    const ok = q.o[k].r;

    document.querySelectorAll(".opt").forEach((button, i) => {

        button.disabled = true;

        if (q.o[i].r) {
            button.classList.add("right");
        } else if (i === k) {
            button.classList.add("wrong");
        }

    });

    if (ok) {
        ps += 10;
    } else {
        keys--;
    }

    setHud();

    const last = qi === cur.length - 1;
    const dead = keys === 0;

    const label = dead
        ? "Tentar a fase de novo"
        : last
            ? "Ver meu carimbo"
            : "Próxima pergunta";

    document.querySelector("#fb").innerHTML = `
        <div class="fb ${ok ? "right" : "wrong"}">

            <strong>
                ${ok
                    ? "Muito bem! +10 pontos."
                    : "Quase! Você gastou uma chave."
                }
            </strong>

            ${q.e}

        </div>

        <button class="btn" id="nx">
            ${label}
        </button>
    `;

    document.querySelector("#nx").onclick = () => {

        if (dead) {
            phase(fi);

        } else if (last) {
            done();

        } else {
            qi++;
            ask();
        }

    };

    document.querySelector("#nx").focus();
}


// ==========================================
// CONCLUIR UMA FASE
// ==========================================

function done() {
    total += ps;
    ps = 0;

    earned.push(fi);

    setHud();

    const f = F[fi];
    const more = fi < F.length - 1;

    app.innerHTML = `
        <div class="card" style="--c:${f.c}">

            <h2>Fase completa!</h2>

            <div class="stamp pop">
                <b>${f.n}</b>
                ${f.fato}
            </div>

            <p style="margin-top:16px">
                Você tem ${total} pontos.
            </p>

            <button class="btn" id="nx">
                ${more
                    ? "Ir para a próxima festa"
                    : "Ver meu álbum"
                }
            </button>

        </div>
    `;

    document.querySelector("#nx").onclick = () => {

        if (more) {
            phase(fi + 1);
        } else {
            end();
        }

    };

    document.querySelector("#nx").focus();
}


// ==========================================
// FINALIZAR O JOGO
// ==========================================

function end() {
    hud.innerHTML = "";

    app.innerHTML = `
        <div class="card">

            <h2>Viagem concluída!</h2>

            <div class="big">
                ${total} / ${F.length * 40}
            </div>

            <p>
                Você completou seu Álbum de Tradições
                e conheceu um pouco mais da cultura paraense.
            </p>

            <div class="album">

                ${F.map(f => `
                    <div class="stamp" style="--c:${f.c}">
                        <b>${f.n}</b>
                        ${f.fato}
                    </div>
                `).join("")}

            </div>

            <button class="btn" id="re">
                Jogar de novo
            </button>

        </div>
    `;

    document.querySelector("#re").onclick = home;
}

function referencias() {
    hud.innerHTML = "";

    app.innerHTML = `
        <div class="card">

            <h1>Fontes e referências</h1>

            <p>
                As informações deste jogo foram fundamentadas
                em documentos institucionais e pesquisas sobre
                as manifestações culturais e populares do Pará.
            </p>

            <div class="references">

                <section>
                    <h2>Círio de Nazaré</h2>

                    <p>
                        IPHAN — Dossiê de registro do Círio de Nazaré.
                    </p>

                    <a href="https://bcr.iphan.gov.br/documentos-do-process/dossie-de-registro-cirio-de-nazare/"
                       target="_blank" rel="noopener noreferrer">
                        Consultar dossiê do IPHAN
                    </a>

                    <p>
                        IPHAN — Patrimônio Imaterial no Pará.
                    </p>

                    <a href="https://www.gov.br/iphan/pt-br/superintendencias/para/patrimonio-mundial"
                       target="_blank" rel="noopener noreferrer">
                        Consultar informações sobre o Círio
                    </a>
                </section>

                <section>
                    <h2>Carimbó</h2>

                    <p>
                        IPHAN — Dossiê de registro do Carimbó.
                    </p>

                    <a href="https://bcr.iphan.gov.br/documentos-do-process/dossie-de-registro-carimbo/"
                       target="_blank" rel="noopener noreferrer">
                        Consultar dossiê do IPHAN
                    </a>

                    <p>
                        IPHAN — Registro do Carimbó como
                        Patrimônio Cultural do Brasil.
                    </p>

                    <a href="https://bcr.iphan.gov.br/acoes-de-salvaguarda/registro-do-carimbo-como-patrimonio-cultural-do-brasil/"
                       target="_blank" rel="noopener noreferrer">
                        Consultar registro cultural
                    </a>
                </section>

                <section>
                    <h2>Marujada de São Benedito</h2>

                    <p>
                        IPHAN — Marujadas de São Benedito no Pará.
                    </p>

                    <a href="https://bcr.iphan.gov.br/bens-culturais/marujadas-de-sao-benedito/"
                       target="_blank" rel="noopener noreferrer">
                        Consultar informações e dossiê
                    </a>

                    <p>
                        IPHAN — Reconhecimento como Patrimônio
                        Cultural do Brasil.
                    </p>

                    <a href="https://www.gov.br/iphan/pt-br/assuntos/noticias/marujadas-de-sao-benedito-o-para-sao-reconhecidas-como-patrimonio-cultural-do-brasil"
                       target="_blank" rel="noopener noreferrer">
                        Consultar notícia do IPHAN
                    </a>
                </section>

                <section>
                    <h2>Festas juninas paraenses</h2>

                    <p>
                        Fundação Cultural do Pará — Arraial de
                        Todos os Santos e manifestações juninas.
                    </p>

                    <a href="https://www.fcp.pa.gov.br/noticia/2653/fundacao-cultural-do-para-abre-arraial-de-todos-os-santos-2026-com-revoada-de-passaros-juninos-na-casa-das-artes"
                       target="_blank" rel="noopener noreferrer">
                        Consultar programação cultural
                    </a>

                    <p>
                        Fundação Cultural do Pará — Pássaros
                        Juninos e cordões de bichos.
                    </p>

                    <a href="https://www.fcp.pa.gov.br/noticia/2666/passaros-juninos-invadem-arraial-de-todos-os-santos"
                       target="_blank" rel="noopener noreferrer">
                        Consultar informações sobre os folguedos
                    </a>
                </section>

            </div>

            <p class="note">
                Acesso às fontes em: 17 de dezembro de 2026.
            </p>

            <button class="btn" id="back">
                Voltar ao início
            </button>

        </div>
    `;

    document.querySelector("#back").onclick = home;
}


// ==========================================
// INICIAR APLICAÇÃO
// ==========================================

home();
