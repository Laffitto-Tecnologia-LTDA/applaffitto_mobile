#!/usr/bin/env bash
# Build e publicação do App Staff na Google Play (Android Publisher API v3).
#
# Uso:
#   source ~/.laffitto-mobile/env.sh
#   scripts/release-android.sh check     # só testa a permissão da service account
#   scripts/release-android.sh build     # prebuild + bundleRelease assinado
#   scripts/release-android.sh upload    # envia o AAB para a faixa (padrão: internal)
#   scripts/release-android.sh all       # build + upload
#
# Variáveis: GOOGLE_PLAY_SERVICE_ACCOUNT_JSON (padrão ~/.laffitto-mobile/google-play-laffitto-sa.json),
#            TRACK=internal, PACKAGE_NAME=pro.laffitto.staff, LAFFITTO_KEYSTORE/LAFFITTO_KEY_PROPERTIES.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
AAB_PATH="${AAB_PATH:-${ROOT}/android/app/build/outputs/bundle/release/app-release.aab}"
PACKAGE_NAME="${PACKAGE_NAME:-pro.laffitto.staff}"
TRACK="${TRACK:-internal}"
SA_JSON="${GOOGLE_PLAY_SERVICE_ACCOUNT_JSON:-$HOME/.laffitto-mobile/google-play-laffitto-sa.json}"
CMD="${1:-}"

build() {
  [[ -n "${LAFFITTO_KEYSTORE:-}" && -f "$LAFFITTO_KEYSTORE" ]] || {
    echo "ERRO: LAFFITTO_KEYSTORE não definido (source ~/.laffitto-mobile/env.sh)" >&2; exit 1; }
  cd "$ROOT"
  npx expo prebuild --platform android --clean --no-install
  (cd android && ./gradlew bundleRelease)
  echo ">>> AAB: $AAB_PATH"
}

play() {
  [[ -f "$SA_JSON" ]] || { echo "ERRO: service account ausente: $SA_JSON" >&2; exit 1; }
  uv run --quiet --with google-auth --with requests python3 - "$1" "$PACKAGE_NAME" "$TRACK" "$AAB_PATH" "$SA_JSON" <<'PY'
import sys
from google.oauth2 import service_account
from google.auth.transport.requests import Request
import requests

mode, package, track, aab_path, sa_path = sys.argv[1:6]
creds = service_account.Credentials.from_service_account_file(
    sa_path, scopes=["https://www.googleapis.com/auth/androidpublisher"])
creds.refresh(Request())
headers = {"Authorization": f"Bearer {creds.token}"}
base = f"https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{package}"

def fail(step, r):
    print(f"ERRO: {step} ({r.status_code}): {r.text[:600]}", file=sys.stderr)
    sys.exit(1)

r = requests.post(f"{base}/edits", headers=headers, timeout=120)
if r.status_code not in (200, 201):
    fail("criar edit", r)
edit = r.json()["id"]

if mode == "check":
    t = requests.get(f"{base}/edits/{edit}/tracks/{track}", headers=headers, timeout=60)
    requests.delete(f"{base}/edits/{edit}", headers=headers, timeout=60)
    if t.status_code != 200:
        fail(f"ler faixa {track}", t)
    releases = t.json().get("releases", [])
    codes = [c for rel in releases for c in rel.get("versionCodes", [])]
    print(f">>> Permissão OK em {package}. Faixa {track}: versionCodes {codes or 'nenhum'}")
    sys.exit(0)

with open(aab_path, "rb") as f:
    up = requests.post(
        f"https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/{package}/edits/{edit}/bundles",
        headers={**headers, "Content-Type": "application/octet-stream"},
        params={"uploadType": "media", "ackBundleInstallationWarning": "true"},
        data=f, timeout=900)
if up.status_code not in (200, 201):
    fail("upload do bundle", up)
code = int(up.json()["versionCode"])
print(f">>> Bundle enviado: versionCode {code}")

rel = requests.put(f"{base}/edits/{edit}/tracks/{track}",
    headers={**headers, "Content-Type": "application/json"},
    json={"track": track, "releases": [{"status": "completed", "versionCodes": [code]}]},
    timeout=120)
if rel.status_code not in (200, 201):
    fail(f"atribuir faixa {track}", rel)

c = requests.post(f"{base}/edits/{edit}:commit", headers=headers, timeout=120)
if c.status_code not in (200, 201):
    fail("commit do edit", c)
print(f">>> versionCode {code} publicado na faixa '{track}' de {package}")
PY
}

case "$CMD" in
  check) play check ;;
  build) build ;;
  upload) [[ -f "$AAB_PATH" ]] || { echo "ERRO: AAB ausente: $AAB_PATH" >&2; exit 1; }; play upload ;;
  all) build; play upload ;;
  *) sed -n 2,13p "$0"; exit 1 ;;
esac
