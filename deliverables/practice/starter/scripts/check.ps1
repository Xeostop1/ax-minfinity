# Windows PowerShell용 공통 검증 게이트
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
Write-Host "== 문법 검사"; python -m py_compile analyzer.py; if ($LASTEXITCODE) { exit 1 }
Write-Host "== 단위 시험"; python -m unittest -v; if ($LASTEXITCODE) { exit 1 }
Write-Host "== 확인 완료"
