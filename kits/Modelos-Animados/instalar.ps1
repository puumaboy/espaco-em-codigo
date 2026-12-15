# Prepara o kit Modelos Animados neste computador (rodar uma vez, na pasta do kit):
#   powershell -ExecutionPolicy Bypass -File instalar.ps1            (basico)
#   powershell -ExecutionPolicy Bypass -File instalar.ps1 -IA        (+ Whisper local, ~2 GB)
#   powershell -ExecutionPolicy Bypass -File instalar.ps1 -Efeitos   (+ baixa a biblioteca de efeitos CC0, ~400 MB)
param([switch]$IA, [switch]$Efeitos)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$falta = @()

function Tem($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }

Write-Host "== Conferindo programas ==" -ForegroundColor Cyan
if (Tem 'node') {
  $v = (node -v).TrimStart('v'); $p = $v.Split('.')
  if ([int]$p[0] -lt 22 -or ([int]$p[0] -eq 22 -and [int]$p[1] -lt 12)) { $falta += "Node.js 22.12+ (voce tem $v):  winget install OpenJS.NodeJS.LTS" } else { Write-Host "Node $v ok" }
} else { $falta += "Node.js 22.12+:  winget install OpenJS.NodeJS.LTS" }
if (Tem 'ffmpeg') { Write-Host "FFmpeg ok" } else { $falta += "FFmpeg (com ffprobe):  winget install Gyan.FFmpeg" }
$py = $null
foreach ($c in @('py', 'python')) { if (Tem $c) { $py = $c; break } }
if ($py) { Write-Host "Python ok ($py)" } else { $falta += "Python 3.11+:  winget install Python.Python.3.12" }
$nav = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ }
if ($nav) { Write-Host "Navegador ok" } else { $falta += "Google Chrome ou Microsoft Edge" }

if ($falta.Count) {
  Write-Host "`nFalta instalar (depois feche e abra o terminal e rode este script de novo):" -ForegroundColor Yellow
  $falta | ForEach-Object { Write-Host "  - $_" }
  exit 1
}

Write-Host "`n== Bibliotecas do motor (npm) ==" -ForegroundColor Cyan
npm ci
if ($LASTEXITCODE) { throw "npm ci falhou" }

Write-Host "`n== Ambiente Python (.venv) ==" -ForegroundColor Cyan
if (-not (Test-Path '.venv\Scripts\python.exe')) { & $py -m venv .venv }
& .venv\Scripts\python.exe -m pip install --upgrade pip -q
& .venv\Scripts\python.exe -m pip install -r requirements.txt -q
if ($IA) { & .venv\Scripts\python.exe -m pip install -r requirements-ia.txt }

if (-not (Test-Path '.env')) { Copy-Item '.env.example' '.env'; Write-Host "Criei o arquivo .env (vazio). So preencha se for usar voz paga." }

if ($Efeitos) {
  Write-Host "`n== Biblioteca de efeitos CC0 (Freesound) ==" -ForegroundColor Cyan
  & .venv\Scripts\python.exe -I tools\baixar_sfx_cc0.py
}

Write-Host "`n== Autochecagem ==" -ForegroundColor Cyan
node tools\check.mjs
