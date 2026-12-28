# Choisit l'iPhone simulé le plus récent (un « Pro » de préférence) et écrit son identifiant.
# Deux versions d'essai d'un même iOS portent un suffixe dans leur nom : on ne garde que les nombres.
import json, re, sys

familles = json.load(sys.stdin)["devices"]
choix = []
for famille, appareils in familles.items():
    if "iOS-" not in famille:
        continue
    version = [int(n) for n in re.findall(r"\d+", famille.split("iOS-", 1)[1])]
    for a in appareils:
        if a["name"].startswith("iPhone") and a.get("isAvailable", True):
            pro = "Pro" in a["name"] and "Max" not in a["name"]
            choix.append((pro, version, a["name"], a["udid"]))
if not choix:
    sys.exit("Aucun iPhone simulé.")
choix.sort()
print("Choisi :", choix[-1], file=sys.stderr)
print(choix[-1][3])
