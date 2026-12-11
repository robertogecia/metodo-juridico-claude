#!/usr/bin/env python3
"""Monta o .mcpb, desempacota numa pasta com espaço no nome (como o Claude Desktop faz)
e roda o teste do servidor contra o pacote. Confere também a soma .sha256.
    python3 test/teste-pacote.py
"""
import hashlib, pathlib, subprocess, sys, tempfile, zipfile

R = pathlib.Path(__file__).resolve().parent.parent
subprocess.run([sys.executable, str(R / "scripts" / "montar.py")], check=True)
arq = R / "dist" / "Metodo-Juridico.mcpb"
soma = (R / "dist" / "Metodo-Juridico.mcpb.sha256").read_text().split()[0]
assert hashlib.sha256(arq.read_bytes()).hexdigest() == soma, "soma .sha256 não confere"
destino = pathlib.Path(tempfile.mkdtemp()) / "Claude Extensions" / "metodo juridico"
destino.mkdir(parents=True)
with zipfile.ZipFile(arq) as z:
    nomes = z.namelist()
    assert not any(n.startswith(("test/", "dist/", ".github/")) for n in nomes), "pacote leva arquivo que não devia"
    for obrig in ["manifest.json", "LICENSE", "icon.png", "server/index.js", "skill/mapa-de-caso/SKILL.md", "skill/print-documento/scripts/print_documento.py"]:
        assert obrig in nomes, f"falta {obrig} no pacote"
    z.extractall(destino)
print("pacote ok:", len(nomes), "arquivos, desempacotado em", destino)
sys.exit(subprocess.run([sys.executable, str(R / "test" / "teste-servidor.py"), str(destino)]).returncode)
