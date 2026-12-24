# Baixa a mídia do parceiro para o nosso B2 e cria a matéria como RASCUNHO.
# Entrada (env PAYLOAD): o JSON do create-draft-post, com "handle", "capa" e, em cada
# seção, "posts": lista de "CODIGO" ou "CODIGO#N" (N = item do carrossel).
import json, os, urllib.request, urllib.parse

BASE = "https://refugioferradura.com.br/api/cron"
AUTH = {"Authorization": "Bearer " + os.environ["CRON_SECRET"], "Content-Type": "application/json",
        "User-Agent": "curl/8.5.0"}

def chamar(caminho, corpo=None):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    req = urllib.request.Request(BASE + caminho, data=dados, headers=AUTH)
    with urllib.request.urlopen(req, timeout=280) as r:
        return json.load(r)

p = json.loads(os.environ["PAYLOAD"])
handle = p.pop("handle")
q = urllib.parse.urlencode({"handles": handle, "detalhe": "1"})
posts = chamar("/instagram-queue/diag-instagram?" + q)["facebook"]["businessDiscovery"][0]["postsDetalhe"]
por_codigo = {x["permalink"].rstrip("/").split("/")[-1]: x for x in posts}
feitos = {}

def arquivar(ref):
    if ref in feitos:
        return feitos[ref]
    codigo, _, n = ref.partition("#")
    post = por_codigo[codigo]
    if n:
        item = post["filhos"][int(n) - 1]
        tipo, url = item["tipo"], item["url"]
    else:
        tipo, url = post["tipo"], post["imagem"]
    r = chamar("/instagram-queue/arquivar-midia",
               {"url": url, "tipo": "video" if tipo == "VIDEO" else "image", "nome": handle})
    print("guardado", ref, r["url"])
    feitos[ref] = r["url"]
    return r["url"]

for s in p["sections"]:
    s["midias"] = [arquivar(x) for x in s.pop("posts", [])]
p["coverImage"] = arquivar(p.pop("capa"))
r = chamar("/create-draft-post", p)
print("RASCUNHO", json.dumps(r))
