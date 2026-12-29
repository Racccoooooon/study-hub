#!/bin/bash
# DBDIR=Ordner mit den SQL-Dateien, POSTGREST=Programm, BACKUP=Backup der alten App, SHOT=Ordner für Bilder
cd "$(dirname "$0")/.."
KEY=$(node -e "const c=require('crypto'),b=x=>Buffer.from(JSON.stringify(x)).toString('base64url');const h=b({alg:'HS256',typ:'JWT'})+'.'+b({role:'anon',exp:2000000000});console.log(h+'.'+c.createHmac('sha256','local-test-secret-local-test-secret-123').update(h).digest('base64url'))")
node tools/build.mjs --local http://127.0.0.1:8123 "$KEY" && node test/${1:-e2e}.mjs
