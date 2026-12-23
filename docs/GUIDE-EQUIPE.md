# Guide d'équipe — Plateforme Scolarité

> API REST NestJS + MongoDB Atlas · thème **Scolarité**
> Dépôt public : <https://github.com/Salmen-BA21/plateforme_scolarite>

## Commence ici

| Si tu es… | Fais maintenant |
|---|---|
| **Salmen** | Ouvre [`TACHES-SALMEN.md`](./TACHES-SALMEN.md) et attaque l'**étape 1**. |
| **Selim** | Lis [`CONTRAT-API.md`](./CONTRAT-API.md). Attends le message « socle poussé », puis ouvre [`TACHES-SELIM.md`](./TACHES-SELIM.md). |
| **Karim** | Lis [`CONTRAT-API.md`](./CONTRAT-API.md), puis [`TACHES-KARIM.md`](./TACHES-KARIM.md), étape 1 (brouillons). |

**Règle unique :** `CONTRAT-API.md` est la source de vérité. On code et on teste à partir de lui.
Toute modification se valide à trois, puis se reporte dans le contrat.

## 1. Le projet en 30 secondes

| Rôle | Module | Routes | Points |
|---|---|---|---|
| Principal | `courses` | `GET /courses`, `GET /courses/:id`, `POST /courses`, `PATCH /courses/:id`, `DELETE /courses/:id` | 4 |
| Secondaire | `students` | `POST /students`, `GET /students/:id` | 2 |

**Décisions verrouillées :**

- MongoDB **Atlas**, base `plateforme_scolarite`.
- `.env` local ignoré par Git ; `.env.example` versionné.
- Swagger sur `/api` ; routes métier à la racine (aucun préfixe global).
- `PATCH` pour modifier un cours ; `DELETE` renvoie `200` avec le document supprimé.
- `email` étudiant unique en minuscules ; `code` de cours unique en majuscules.
- Tout le monde sur `main`, sans branches ; commits fréquents.

**Hors périmètre :** authentification, front-end, troisième module, pagination/recherche/filtres, liste et modification/suppression des étudiants.

## 2. Qui possède quoi

| Membre | Mission | Fichiers principaux |
|---|---|---|
| **Salmen** | Socle + module Students | `.env.example`, `package.json`, `src/main.ts`, `src/app.module.ts`, `src/students/**` |
| **Selim** | Module Courses (CRUD complet) | `src/courses/**` + ajout de `CoursesModule` dans `src/app.module.ts` |
| **Karim** | Swagger, README, `API.md`, Postman, recette, démo | `README.md`, `docs/API.md`, `docs/TESTS-POSTMAN.md`, `docs/DEMO.md`, `docs/postman/**`, décorateurs Swagger |

**3 règles :**

1. Ne modifie pas le dossier d'un autre membre sans le prévenir.
2. `src/app.module.ts` est partagé : fais `git pull` juste avant de l'éditer.
3. Karim fait sa passe Swagger **après** l'annonce « module prêt ». Un bug se signale au propriétaire ; un test qui échoue ne se laisse pas de côté.

Guides individuels : [`SALMEN`](./TACHES-SALMEN.md) · [`SELIM`](./TACHES-SELIM.md) · [`KARIM`](./TACHES-KARIM.md).

## 3. Plan de l'équipe (4 étapes)

| Étape | Qui | Durée | Fini quand… |
|---|---|---|---|
| **0. Démarrage** | Tous | 15 min | Guides poussés, Atlas créé, chacun a cloné et installé. |
| **1. Socle + Students** | Salmen | 2 h 30 – 3 h | L'API démarre, `/api` s'ouvre, Students répond. |
| **2. Courses** | Selim | 1 h 30 – 2 h | Les 5 routes cours fonctionnent, Students fonctionne toujours. |
| **3. Docs + recette** | Karim | 2 h 30 | Swagger complet, Postman vert, README et rapport prêts. |
| **4. Répétition démo** | Tous | 30 min | Chacun présente sa partie et justifie ses choix. |

**En parallèle :**

- Salmen pousse le socle dès que l'application démarre avec Atlas, avant même de finir Students.
- Karim prépare ses brouillons pendant que Salmen et Selim codent ; il exécute les tests quand les modules sont poussés.

## 4. Git et GitHub

### Installation (une fois, ≈ 10 min)

Ne travaille **jamais** dans l'ancien dossier `plateforme_e-commerce`.

```bash
git clone https://github.com/Salmen-BA21/plateforme_scolarite.git
cd plateforme_scolarite
git config user.name "Ton Nom"
git config user.email "ton-email-github@example.com"
npm install --legacy-peer-deps
```

Salmen ajoute Selim et Karim dans **Settings → Collaborators** (accès *Write*). Le dépôt reste **public**.

### Boucle quotidienne

```bash
git pull                    # récupérer le travail de l'équipe
git status                  # vérifier son état
# ... coder, lancer, tester ...
npm run build
git status                  # jamais de .env ici
git add .                   # ajouter ses fichiers
git commit -m "feat(courses): implémenter le CRUD"
git pull                    # reprendre les nouveautés avant de pousser
git push
```

**Règles :**

- Pas de branches : tout le monde sur `main`.
- Petit commit par idée : `feat(students): ...`, `feat(courses): ...`, `docs(swagger): ...`, `test(postman): ...`, `fix(courses): ...`.
- `.env` n'est jamais commité. Aucune URI Atlas avec mot de passe dans un fichier, un message ou une capture. Fuite = changer le mot de passe Atlas.
- **Conflit :** ouvrir le fichier, garder la bonne version, supprimer `<<<<<<<`, `=======`, `>>>>>>>`, relancer `npm run build`, puis `git add .`, `git commit`, `git push`. En cas de doute, appeler l'auteur de l'autre modification.

### Premier commit (Salmen, ≈ 2 min)

```bash
git pull
git status
git add docs/
git commit -m "docs: ajouter le guide d'équipe, le contrat et les guides de tâches"
git push
```

Ensuite, Selim et Karim font `git pull`.

## 5. Définition de « terminé »

**Ton code :**

- [ ] La fonctionnalité respecte le contrat (routes, champs, normalisation, codes HTTP).
- [ ] Elle fonctionne avec Atlas : cas normal + erreurs (`400`, `404`, `409`), jamais de `500`.
- [ ] `npm run build`, `npm run lint` et `npm test` passent.
- [ ] Les specs générées inutiles ou cassées sont supprimées ou adaptées.
- [ ] Le code est poussé sur `main` avec un message clair, et tu sais l'expliquer.

**Le projet livré (en plus) :**

- [ ] Swagger sur `/api` : tags `students` et `courses`, 7 routes, corps, exemples, réponses d'erreur.
- [ ] Collection Postman entièrement verte, y compris les cas d'erreur.
- [ ] README permettant de cloner, configurer et lancer le projet.
- [ ] `git ls-files .env` ne renvoie rien ; aucun secret dans l'historique.
- [ ] Les trois membres ont des commits réguliers.

## 6. Démonstration (8–10 min)

1. **Salmen (≈ 3 min)** — architecture (`AppModule`, `main.ts`), Swagger, puis `POST /students` (`201`, `409`, `400`) et `GET /students/:id` (`200`, `404`, `400`).
2. **Selim (≈ 3 min)** — `POST /courses` (`201`, `409`, `400`), `GET /courses`, `GET /courses/:id`, `PATCH` partiel (`200`), `DELETE` (`200`), `GET` après suppression (`404`), identifiant invalide (`400`).
3. **Karim (≈ 2 min)** — Swagger complet, Collection Runner au vert, `API.md`, README, rapport de recette, collections dans Atlas.
4. **Questions (≈ 2 min)** — chacun répond sur sa partie. Trajet d'une requête à savoir : route → DTO/`ValidationPipe` → contrôleur → service → modèle Mongoose → MongoDB → réponse.

## 7. Pièges à éviter

**Ça casse l'API :**

- `app.setGlobalPrefix('api')` → **interdit**. Swagger est sur `/api`, les routes restent `/students` et `/courses`.
- Import relatif sans `.js` → le projet est en ESM : écris `from './students.module.js'`.
- Identifiant `abc` non vérifié → `Types.ObjectId.isValid(id)` avant toute requête, sinon `500`.
- Doublon non géré → index `unique` + interception de l'erreur `11000` → `409`.

**Ça casse le projet :**

- `.env` commité → `git status` avant chaque `git add` ; seul `.env.example` est versionné.
- `MongooseServerSelectionError` → vérifier l'IP Atlas, l'URI et le mot de passe (caractères spéciaux encodés).
- Specs générées laissées telles quelles → les adapter ou les supprimer pour que `npm test` passe.
- Code recopié sans comprendre → relire le guide et savoir expliquer chaque décorateur à la démo.

**Prochain pas :** Salmen ouvre [`TACHES-SALMEN.md`](./TACHES-SALMEN.md) et fait l'étape 1 (commit des guides).
