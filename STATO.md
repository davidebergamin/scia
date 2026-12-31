# STATO v3 (aggiornato dal coordinatore)
Fase 1: ACCOUNT consegnato. In corso MOTORE, FISICA, AVATAR, UI + ASSET-AMBIENTI (assets_env.js), ASSET-CREATURE (assets_life.js), LUCE (fx.js)
Fase 2: un agente per mappa (8), a gruppi di 4
Fase 3: collaudo, bilanciamento, prestazioni, bug, pubblicazione
Ramo git: v3 in /home/claude/scia3 (remote davidebergamin/scia). Deploy: import in Cloudflare Artifacts namespace scia (nuovo nome repo ogni volta), poi assets-upload-session + PUT script.
Nota deploy account: creare D1 "scia", binding DB, modulo schema.sql text, run_worker_first /ws/* /api/*, _headers; nuovi id mappe e tempi minimi in src/tracks.js; modificatori settimanali in play.js.
Hotfix v2.1 (pulsanti fine gara, tap.js) già online dal ramo main.
