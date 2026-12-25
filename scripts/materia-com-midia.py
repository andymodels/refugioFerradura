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
handle = p.pop("handle", "")
cache, feitos = {}, {}

def posts_de(h):
    if h not in cache:
        q = urllib.parse.urlencode({"handles": h, "detalhe": "1"})
        lista = chamar("/instagram-queue/diag-instagram?" + q)["facebook"]["businessDiscovery"][0]["postsDetalhe"]
        cache[h] = {x["permalink"].rstrip("/").split("/")[-1]: x for x in lista}
    return cache[h]

def arquivar(ref):
    """ref: CODIGO, CODIGO#N ou perfil:CODIGO#N. Devolve None se a mídia não puder ser baixada."""
    if ref in feitos:
        return feitos[ref]
    h, _, resto = ref.rpartition(":")
    h = h or handle
    codigo, _, n = resto.partition("#")
    try:
        post = posts_de(h)[codigo]
        if n:
            item = post["filhos"][int(n) - 1]
            tipo, url = item["tipo"], item["url"]
        else:
            tipo, url = post["tipo"], post["imagem"]
        r = chamar("/instagram-queue/arquivar-midia",
                   {"url": url, "tipo": "video" if tipo == "VIDEO" else "image", "nome": h})
    except Exception as e:
        print("FALHOU", ref, e)
        return None
    print("guardado", ref, r["url"])
    feitos[ref] = r["url"]
    return r["url"]

# "somente_midia": lista de refs -> só guarda no B2, sem criar matéria.
if "somente_midia" in p:
    for x in p["somente_midia"]:
        arquivar(x)
    raise SystemExit(0)

for s in p["sections"]:
    s["midias"] = [u for u in (arquivar(x) for x in s.pop("posts", [])) if u]
p["coverImage"] = arquivar(p.pop("capa"))
r = chamar("/create-draft-post", p)
print("RASCUNHO", json.dumps(r))
