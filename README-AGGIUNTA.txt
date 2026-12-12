Aggiunta Playwright per a3273/remote-lab

Carica questi due percorsi esattamente nella root del repository:
1) .github/workflows/playwright-url-check.yml
2) tests/public-site.spec.cjs

I file seguenti devono già esistere nella root e non vanno sostituiti:
- package.json
- playwright.config.cjs

Dopo il commit:
GitHub -> Actions -> Remote Browser Check (Playwright) -> Run workflow
Inserisci solo un sito pubblico che sei autorizzato a testare, ad esempio https://example.com.

Il workflow salva gli screenshot e il report come Artifact per 3 giorni.
Non usarlo su localhost, reti private o siti per i quali non hai autorizzazione.
