// Se saiu versão nova, troca sozinho. Os dados ficam no aparelho e não se perdem.
(function () {
  const minha = document.querySelector('meta[name="versao"]')?.content, { telas } = APP; if (!minha || !/^http/.test(location.protocol)) return;
  const mais = telas.mais;
  telas.mais = () => mais().replace(/<\/main>$/, `<p class="dica versao">Versão ${minha}</p></main>`);
  let vendo = false, ultima = 0;
  // Não recarrega no meio de um registro (que continua aberto por trás da ajuda), de um treino ou enquanto a pessoa digita
  const livre = () => !["servico", "treino", "ajuda"].includes(APP.E.tela) && !document.activeElement?.matches("input,textarea");
  async function ver() {
    if (vendo || Date.now() - ultima < 60000) return; vendo = true; ultima = Date.now();
    try {
      const r = await fetch(location.pathname, { cache: "reload" }), nova = r.ok && (await r.text()).match(/name="versao" content="(\w+)"/)?.[1];
      let tentou = ""; try { tentou = sessionStorage.getItem("versao-tentada"); } catch { }
      if (nova && nova !== minha && nova !== tentou && livre()) { try { sessionStorage.setItem("versao-tentada", nova); } catch { return; } location.reload(); }
    } catch { } finally { vendo = false; } // sem internet: segue com a versão que tem
  }
  addEventListener("load", ver);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") ver(); });
  addEventListener("pageshow", ev => { if (ev.persisted) ver(); });
})();
