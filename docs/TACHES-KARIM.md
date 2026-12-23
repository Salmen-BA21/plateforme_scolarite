# Tâche — Karim : Swagger, documentation, démo

> **Mission :** compléter Swagger, rédiger le README et `docs/API.md`, construire le module `teachers`, et préparer le scénario de démo.
> **Barème :** Swagger (1 pt), démonstration (2 pts), et tes commits comptent pour Git/GitHub.
> **À lire avant :** [`GUIDE-EQUIPE.md`](./GUIDE-EQUIPE.md) et [`CONTRAT-API.md`](./CONTRAT-API.md).
> **Temps total estimé :** ≈ 2 h 30.
>
> **Commence maintenant :** lis le contrat et prépare le plan du README (étape 1). Tu peux travailler pendant que Salmen et Selim codent ; tu exécutes tes tests **après** avoir poussé ton module `teachers`.

## Ton parcours (5 étapes)

| # | Étape | Quand | Durée | Fini quand… |
|---|---|---|---|---|
| 1 | Préparer les brouillons | Maintenant | 20 min | Plan README prêt |
| 1bis | Construire le module `teachers` | Après brouillons | 30 min | Schéma, DTO, module, service, contrôleur `teachers` ; build vert |
| 2 | Passe Swagger | Modules poussés | 25 min | 7 routes complètes, *Try it out* OK |
| 3 | README et `API.md` | Modules poussés | 30 min | Docs exactes, alignées sur l'API réelle |
| 4 | Scénario de démo | Avant la démo | 15 min | `DEMO.md` prêt et répété avec l'équipe |

**Tu dois savoir expliquer :**

- Swagger / OpenAPI : à quoi ça sert.
- `@ApiTags`, `@ApiOperation`, `@ApiProperty`, `@ApiParam` et les décorateurs de réponse.
- Les codes `200`, `201`, `400`, `404`, `409` avec un exemple du projet pour chacun.

**Tes livrables :**

| Livrable | Chemin |
|---|---|
| README principal (remplace celui du starter) | `README.md` |
| Référence d'API | `docs/API.md` |
| Scénario de démo | `docs/DEMO.md` |
| Passe finale des décorateurs Swagger | `src/students/**`, `src/courses/**`, `src/teachers/**` |

Tu ne changes **ni les routes, ni les champs, ni la logique** de `students` (Salmen) ni de `courses` (Selim). Tu construis **ton propre** module `teachers` (étape 1bis). Si un test révèle un bug chez un autre, tu préviens le propriétaire. S'il t'autorise à corriger, fais-le dans un commit `fix(...)` clair.

**Ordre de travail :**

| Moment | Action |
|---|---|
| Maintenant | Lis le contrat, prépare le README en brouillon. |
| Socle poussé | `git pull`, lance l'app, vérifie que `/api` s'ouvre. |
| Students poussé | Teste Students dans Swagger, commence la passe Swagger sur `students`. |
| Teachers construit | Construit le module `teachers` (étape 1bis), vérifie `POST`/`GET` dans Swagger. |
| Courses poussé | `git pull`, passe Swagger complète, README, `API.md`. |
| Avant la démo | Finalise `DEMO.md` et fais valider par l'équipe. |

---

## Étape 1 — Préparer les brouillons (≈ 20 min)

Lis [`CONTRAT-API.md`](./CONTRAT-API.md). Prépare :

- le plan du README (voir étape 3).

**Fini quand :** ton plan README est prêt avant l'arrivée des modules.

---

## Étape 1bis — Construire le module `teachers` (≈ 30 min)

Karim construit sa propre ressource pour pratiquer le flux REST (même schéma que Salmen pour Students). Crée :

- `src/teachers/schemas/teacher.schema.ts` — `@Prop` : `firstName`, `lastName`, `email` (unique, lowercase), `specialty`
- `src/teachers/dto/create-teacher.dto.ts` — `@IsString`, `@IsNotEmpty`, `@IsEmail`, `@Transform` (trim + lowercase email)
- `src/teachers/teachers.module.ts` — `MongooseModule.forFeature([{ name: Teacher.name, schema: TeacherSchema }])`
- `src/teachers/teachers.service.ts` — `InjectModel`, `create` avec vérification doublon email → `409`, `findOne` avec `Types.ObjectId.isValid` → `400` / `404`
- `src/teachers/teachers.controller.ts` — `@Post()` et `@Get(':id')` uniquement

Enregistre `TeachersModule` dans `src/app.module.ts` imports.

Tous les imports relatifs en `.js`. Build vert avant de passer à la suite.

---

## Étape 2 — Passe Swagger (≈ 25 min)

Swagger est déjà branché sur `/api` par Salmen ; Salmen et Selim ont mis les décorateurs de base. Vérifie et complète.

**Check-list pour chacune des 9 routes :**

- [ ] route sous le bon tag (`students`, `courses` ou `teachers`) ;
- [ ] résumé en français (`@ApiOperation`) ;
- [ ] paramètre `id` décrit avec un exemple (`@ApiParam`) ;
- [ ] corps de requête avec champs, types, exemples et champs obligatoires (`@ApiProperty`) ;
- [ ] réponses possibles listées (`201`, `200`, `400`, `404`, `409` selon la route) ;
- [ ] *Try it out* donne réellement le statut annoncé.

```ts
@ApiTags('courses')                                  // tag du contrôleur
@ApiOperation({ summary: 'Créer un cours' })         // résumé de la route
@ApiParam({ name: 'id', example: '665f1c2a9b1e4a0012345679' })
@ApiCreatedResponse({ description: 'Le cours créé' })
@ApiOkResponse({ description: 'Le cours modifié' })
@ApiBadRequestResponse({ description: 'Corps ou identifiant invalide' })
@ApiNotFoundResponse({ description: 'Cours introuvable' })
@ApiConflictResponse({ description: 'Code de cours déjà utilisé' })
@ApiProperty({ example: 'INF301', description: 'Code unique du cours' }) // dans un DTO
```

Dans Swagger, crée une ressource puis copie son `_id` dans les appels suivants (Swagger n'enchaîne pas les identifiants). Vérifie au moins un succès et une erreur par route, dont les `409` et `400`.

```bash
git pull
git add <fichiers Swagger modifiés>
git commit -m "docs(swagger): compléter les décorateurs et les exemples"
git push
```

**Fini quand :** les 7 routes sont complètes et *Try it out* passe.

---

## Étape 3 — README et `docs/API.md` (≈ 30 min)

### 3.1 README

Remplace le README du starter par un README de projet, en français, **exact** (ne décris que ce qui existe). Plan conseillé :

1. **Présentation** : API « Plateforme Scolarité », thème, `courses` (CRUD complet), `students` (création + consultation) et `teachers` (création + consultation).
2. **Équipe** : Salmen (socle + Students), Selim (Courses), Karim (Teachers, Swagger, docs, démo).
3. **Stack** : NestJS, MongoDB Atlas, Mongoose, class-validator, Swagger.
4. **Routes** : tableau des 9 routes (méthode, chemin, rôle, statuts).
5. **Installation** :
   ```bash
   git clone https://github.com/Salmen-BA21/plateforme_scolarite.git
   cd plateforme_scolarite
   npm install --legacy-peer-deps
   ```
6. **Configuration** : `.env` créé depuis `.env.example` avec `PORT` et `MONGODB_URI` (base `plateforme_scolarite`) ; rappeler l'IP à autoriser dans Atlas. **Aucune vraie URI avec mot de passe.**
7. **Lancement et tests** : `npm run start:dev`, API sur `http://localhost:3000`, Swagger sur `/api`.
8. **Structure du projet** (arborescence simplifiée de `src/` et `docs/`).
9. **Choix techniques et limites** : `PATCH`, double validation DTO + Mongoose, unicité et `409`, `DELETE` qui renvoie le document, pas d'authentification ni de front-end. Liens vers `docs/CONTRAT-API.md`, `docs/API.md`, `docs/GUIDE-EQUIPE.md`.

Relis chaque commande ; teste-les dans un clone frais si possible.

```bash
git add README.md
git commit -m "docs(readme): documenter l'installation, les routes et les tests"
git push
```

### 3.2 `docs/API.md`

Une référence courte, alignée sur les réponses **réelles** :

1. Conventions : URL de base, JSON, pas d'authentification, identifiants (`400` / `404`).
2. Students : `POST /students`, `GET /students/:id` — exemple de requête, exemple de réponse, erreurs.
3. Courses : les 5 routes — mêmes éléments, avec exemples réels (récupère un vrai `_id`, le format réel de `birthDate`).
4. Tableau récapitulatif des erreurs (`400`, `404`, `409`) et liens vers Swagger.

Si un exemple diffère de la réalité, signale d'abord le bug au propriétaire ; ne masque pas un écart dans la doc.

```bash
git add docs/API.md
git commit -m "docs(api): ajouter la référence des endpoints et des exemples"
git push
```

**Fini quand :** README et `API.md` sont poussés et conformes à l'API réelle.

---

## Étape 4 — Scénario de démo (≈ 15 min)

Rédige `docs/DEMO.md` : un déroulé chronométré, avec les clics et les corps exacts. Reprends le guide d'équipe :

1. **Avant :** `npm run start:dev` lancé, Swagger ouvert, README et `API.md` prêts.
2. **Salmen (≈ 3 min) :** architecture, Swagger, `POST /students` (`201`, `409`, `400`), `GET /students` (`200`, `404`, `400`).
3. **Selim (≈ 3 min) :** `POST /courses` (`201`, `409`, `400`), `GET` liste et détail, `PATCH` (`200`), `DELETE` (`200`), `GET` après suppression (`404`), id invalide (`400`).
4. **Karim (≈ 2 min) :** `POST /teachers` (`201`, `409`, `400`), `GET /teachers` (`200`, `404`, `400`), Swagger complet, `API.md`, README.

Répète le scénario une fois avec l'équipe et note ce qui coince.

```bash
git add docs/DEMO.md
git commit -m "docs(demo): ajouter le scénario de démonstration"
git push
```

**Fini quand :** `DEMO.md` est répété et validé par l'équipe.

## Terminé ?

- [ ] Swagger sur `/api` : tags `students`, `courses` et `teachers`, 9 routes, corps/exemples, paramètres, réponses d'erreur ; *Try it out* OK.
- [ ] README complet et exact ; `docs/API.md` conforme aux réponses réelles.
- [ ] `docs/DEMO.md` prêt et répété avec l'équipe.
- [ ] Aucun secret dans Git ; `npm run build`, `npm run lint`, `npm test` passent ; commits poussés.

## Erreurs fréquentes

| Symptôme | Solution |
|---|---|
| `ECONNREFUSED` partout | Démarrer l'API (`npm run start:dev`). |
| Swagger n'affiche pas un corps | Ajouter `@ApiProperty` dans le DTO ou vérifier `@Body() dto: MonDto`. |
| Conflit en éditant un DTO | `git pull`, garder les deux modifications utiles, rebuilder, commit, push. |
| `npm test` échoue | Specs générées non adaptées : demander au propriétaire de les supprimer ou adapter. |

## Démo — ton passage et questions

**Ton passage (≈ 2 min) :** Swagger complet sur `/api`, *Try it out* sur chaque route, puis README et `API.md`.

**Questions probables :**

- *Swagger :* à quoi ça sert, et la différence avec un test manuel sur l'API.
- *Pourquoi tester les cas d'erreur ?* Pour vérifier qu'aucune saisie invalide, aucun identifiant mal formé et aucun doublon ne produit de `500`, et que les `400`/`404`/`409` respectent le contrat.
- *Comment sais-tu que la doc est à jour ?* Chaque exemple de `docs/API.md` est exécuté contre l'API réelle avant la démo.
