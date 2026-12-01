#!/usr/bin/env bash
# 공통 검증 게이트: 사람·AI 모두 변경 후 이 스크립트를 실행하고 결과를 verification.md에 붙임.
set -euo pipefail
cd "$(dirname "$0")/.."
echo "== 문법 검사"; python -m py_compile analyzer.py
echo "== 단위 시험"; python -m unittest -v
echo "== 확인 완료"
