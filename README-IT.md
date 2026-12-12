# Remote Lab per LibreChat — GitHub Actions + Playwright

Questi file creano due workflow manuali eseguiti su runner cloud GitHub:

- `Remote Python Run`: esegue un file Python già presente sotto `lab/`.
- `Remote Browser Check (Playwright)`: apre un sito pubblico, controlla il codice HTTP, registra titolo e screenshot.

## Requisiti e visibilità

Per usare i runner standard senza addebito di minuti, il repository deve essere **pubblico**. Codice, workflow, log e artifact possono essere visibili ai lettori del repository. Non caricare codice privato, credenziali, cookie, dati personali o screenshot di aree riservate. Questi workflow non ricevono segreti applicativi e hanno `contents: read`.

I runner pubblici standard sono gratuiti e senza quota mensile di minuti; restano i limiti GitHub, ad esempio un massimo di 6 ore per job e limiti di concorrenza. I workflow qui impostano timeout più brevi. Non è un server persistente: ogni esecuzione crea una VM temporanea.

## Come caricare

Crea un repository GitHub pubblico chiamato `remote-lab` (o altro nome) e carica il contenuto dello ZIP mantenendo la struttura delle cartelle. Non caricare `.env`, token o segreti. Il branch predefinito deve essere `main`.

Attendi il commit sulla branch `main`, poi apri **Actions**: dovresti vedere `Remote Python Run` e `Remote Browser Check (Playwright)`. GitHub mostra il pulsante **Run workflow** solo quando il file workflow è nella branch predefinita.

## Primo test manuale

1. Apri Actions → Remote Python Run → Run workflow → conferma `lab/smoke_test.py`.
2. Apri Actions → Remote Browser Check (Playwright) → Run workflow → lascia `https://example.com`.
3. Apri la run completata e guarda Summary, log e artifact screenshot.

## Collegamento a LibreChat

Dopo il test manuale, aggiungi il GitHub Remote MCP Server in LibreChat con il solo toolset `actions`:

- URL: `https://api.githubcopilot.com/mcp/x/actions`
- Transport: Streamable HTTPS
- Authentication: API Key → Each user provides their own key → Bearer

Il server MCP remoto di GitHub richiede un token GitHub valido nell'header Authorization. Crea un fine-grained personal access token limitato al solo repository `remote-lab`, con **Actions: Read and write** e **Contents: Read-only** (Metadata: Read-only, normalmente automatico). Conserva il token in Configure dentro LibreChat; non inserirlo nel repository, in un workflow o in chat.

Nel toolset Actions i nomi includono `actions_list`, `actions_run_trigger`, `actions_get` e `get_job_logs`. Per avviare un workflow, usa il suo file name e `workflow_dispatch`. Il workflow deve già esistere nella branch predefinita.

## Attenzione alla sicurezza

- Non usare questo repository pubblico per eseguire sorgenti private o riservate.
- Non aggiungere segreti GitHub al repository di laboratorio.
- I file Python in `lab/` sono eseguiti con accesso al runner; carica solo script che intendi eseguire.
- Il workflow browser accetta soltanto URL HTTP/HTTPS e blocca host locali/indirizzi privati. Usa solo siti pubblici per i quali hai autorizzazione al test.
- Screenshot e report sono caricati come artifact per 3 giorni e possono essere accessibili ai lettori del repository pubblico.
- Non inviare moduli di registrazione, acquisti, cancellazioni o altre azioni con effetti reali senza autorizzazione esplicita.

## Limiti

GitHub-hosted runners standard sono gratuiti per repository pubblici, ma non illimitati in ogni senso: ogni job ha limiti temporali, di concorrenza e di policy. Non forniscono un browser interattivo persistente, ma un test automatico headless per ogni run.
