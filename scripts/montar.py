#!/usr/bin/env python3
"""Gera dist/Metodo-Juridico.mcpb e dist/Metodo-Juridico.mcpb.sha256 a partir do manifest.json."""
import hashlib, json, pathlib, re, zipfile

R = pathlib.Path(__file__).resolve().parent.parent
man = json.loads((R / "manifest.json").read_text(encoding="utf-8"))
v = re.search(r"VERSAO = '([^']+)'", (R / "server" / "atualizacao.js").read_text(encoding="utf-8")).group(1)
assert man["version"] == v, f"manifest {man['version']} != atualizacao.js {v}"
dist = R / "dist"; dist.mkdir(exist_ok=True)
arq = dist / "Metodo-Juridico.mcpb"
with zipfile.ZipFile(arq, "w", zipfile.ZIP_DEFLATED) as z:
    for nome in ["manifest.json", "icon.png", "LICENSE"]:
        z.write(R / nome, nome)
    for pasta in ["server", "skill"]:
        for p in sorted((R / pasta).rglob("*")):
            if p.is_file() and p.name != ".DS_Store" and "__pycache__" not in p.parts:
                z.write(p, p.relative_to(R).as_posix())
soma = hashlib.sha256(arq.read_bytes()).hexdigest()
(dist / "Metodo-Juridico.mcpb.sha256").write_text(f"{soma}  Metodo-Juridico.mcpb\n")
print(arq.name, v, soma)
