# Tâche — Karim : Swagger, documentation, Postman, recette

> **Mission :** compléter Swagger, rédiger le README et `docs/API.md`, construire et exécuter la collection Postman, rédiger le rapport de recette et le scénario de démo.
> **Barème :** Swagger (1 pt), démonstration (2 pts), et tes commits comptent pour Git/GitHub.
> **À lire avant :** [`GUIDE-EQUIPE.md`](./GUIDE-EQUIPE.md) et [`CONTRAT-API.md`](./CONTRAT-API.md).
> **Temps total estimé :** ≈ 2 h 30.
>
> **Commence maintenant :** lis le contrat et prépare le plan de la collection Postman (étape 1). Tu peux travailler pendant que Salmen et Selim codent ; tu exécutes les tests **après** qu'ils ont poussé leurs modules.

## Ton parcours (6 étapes)

| # | Étape | Quand | Durée | Fini quand… |
|---|---|---|---|---|
| 1 | Préparer les brouillons | Maintenant | 20 min | Plan Postman + plan README prêts |
| 2 | Passe Swagger | Modules poussés | 25 min | 7 routes complètes, *Try it out* OK |
| 3 | README et `API.md` | Modules poussés | 30 min | Docs exactes, alignées sur l'API réelle |
| 4 | Collection Postman | Modules poussés | 40 min | 19 requêtes vertes, collection exportée |
| 5 | Rapport de recette | Collection verte | 20 min | `TESTS-POSTMAN.md` rempli avec de vrais résultats |
| 6 | Scénario de démo | Avant la démo | 15 min | `DEMO.md` prêt et répété avec l'équipe |

**Tu dois savoir expliquer :**

- Swagger / OpenAPI : à quoi ça sert, et la différence avec les tests Postman.
- `@ApiTags`, `@ApiOperation`, `@ApiProperty`, `@ApiParam` et les décorateurs de réponse.
- Les codes `200`, `201`, `400`, `404`, `409` avec un exemple du projet pour chacun.
- Comment Postman récupère l'`_id` créé et pourquoi la collection est rejouable (variables dynamiques).
- Ce que vérifie `pm.test` / `pm.expect` par rapport à un simple clic sur *Send*.

**Tes livrables :**

| Livrable | Chemin |
|---|---|
| README principal (remplace celui du starter) | `README.md` |
| Référence d'API | `docs/API.md` |
| Collection Postman exportée | `docs/postman/plateforme_scolarite.postman_collection.json` |
| Rapport de recette | `docs/TESTS-POSTMAN.md` |
| Scénario de démo | `docs/DEMO.md` |
| Passe finale des décorateurs Swagger | `src/students/**`, `src/courses/**` |

Tu ne changes **ni les routes, ni les champs, ni la logique**. Si un test révèle un bug, tu préviens le propriétaire (Salmen pour Students/socle, Selim pour Courses). S'il t'autorise à corriger, fais-le dans un commit `fix(...)` clair.

**Ordre de travail :**

| Moment | Action |
|---|---|
| Maintenant | Lis le contrat, prépare le plan de la collection Postman et le README en brouillon. |
| Socle poussé | `git pull`, lance l'app, vérifie que `/api` s'ouvre. |
| Students poussé | Teste Students dans Swagger, commence la passe Swagger sur `students`. |
| Courses poussé | `git pull`, passe Swagger complète, collection Postman, README, `API.md`, recette. |
| Avant la démo | Finalise `DEMO.md` et fais valider par l'équipe. |

---

## Étape 1 — Préparer les brouillons (≈ 20 min)

Lis [`CONTRAT-API.md`](./CONTRAT-API.md). Prépare :

- la liste des 19 requêtes Postman dans l'ordre (voir étape 4) ;
- le plan du README (voir étape 3).

**Fini quand :** tes plans sont prêts avant l'arrivée des modules.

---

## Étape 2 — Passe Swagger (≈ 25 min)

Swagger est déjà branché sur `/api` par Salmen ; Salmen et Selim ont mis les décorateurs de base. Vérifie et complète.

**Check-list pour chacune des 7 routes :**

- [ ] route sous le bon tag (`students` ou `courses`) ;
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

1. **Présentation** : API « Plateforme Scolarité », thème, `courses` (CRUD complet) et `students` (création + consultation).
2. **Équipe** : Salmen (socle + Students), Selim (Courses), Karim (Swagger, docs, tests).
3. **Stack** : NestJS, MongoDB Atlas, Mongoose, class-validator, Swagger, Postman.
4. **Routes** : tableau des 7 routes (méthode, chemin, rôle, statuts).
5. **Installation** :
   ```bash
   git clone https://github.com/Salmen-BA21/plateforme_scolarite.git
   cd plateforme_scolarite
   npm install --legacy-peer-deps
   ```
6. **Configuration** : `.env` créé depuis `.env.example` avec `PORT` et `MONGODB_URI` (base `plateforme_scolarite`) ; rappeler l'IP à autoriser dans Atlas. **Aucune vraie URI avec mot de passe.**
7. **Lancement et tests** : `npm run start:dev`, API sur `http://localhost:3000`, Swagger sur `/api`, import de la collection Postman et lancement du Collection Runner.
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
4. Tableau récapitulatif des erreurs (`400`, `404`, `409`) et liens vers Swagger et Postman.

Si un exemple diffère de la réalité, signale d'abord le bug au propriétaire ; ne masque pas un écart dans la doc.

```bash
git add docs/API.md
git commit -m "docs(api): ajouter la référence des endpoints et des exemples"
git push
```

**Fini quand :** README et `API.md` sont poussés et conformes à l'API réelle.

---

## Étape 4 — Collection Postman (≈ 40 min)

### 4.1 Variables de collection

| Variable | Valeur initiale | Rôle |
|---|---|---|
| `baseUrl` | `http://localhost:3000` | Racine de l'API (**pas** `/api` : `/api` est Swagger) |
| `studentId` | vide | Rempli par le test de création d'étudiant |
| `studentEmail` | vide | Rempli par le script de pré-requête |
| `courseId` | vide | Rempli par le test de création de cours |
| `courseCode` | vide | Rempli par le script de pré-requête |

Crée deux dossiers, **Students** puis **Courses**. Le Collection Runner exécute les requêtes dans l'ordre : respecte le tableau ci-dessous.

### 4.2 Rendre la collection rejouable

Dans **Scripts → Pre-request** de la requête de création d'étudiant :

```js
pm.collectionVariables.set('studentEmail', `student.${Date.now()}@example.com`);
```

Dans **Scripts → Pre-request** de la requête de création de cours :

```js
pm.collectionVariables.set('courseCode', `INF${Date.now()}`);
```

Utilise `{{studentEmail}}` et `{{courseCode}}` dans les corps JSON (`Body → raw → JSON`). Les requêtes « doublon » réutilisent la même variable **sans** script de pré-requête, pour provoquer le `409`.

### 4.3 Assertions et enchaînement des identifiants

Dans **Scripts → Post-response** (onglet **Tests** sur les anciennes versions) de `POST /students` :

```js
pm.test('201 Created', () => pm.response.to.have.status(201));
const student = pm.response.json();
pm.test('_id présent', () => pm.expect(student._id).to.be.a('string'));
pm.collectionVariables.set('studentId', student._id);
```

Même principe pour `POST /courses` avec `courseId`. Exemple pour un cas d'erreur :

```js
pm.test('409 Conflict', () => pm.response.to.have.status(409));
pm.test('Message', () =>
  pm.expect(pm.response.json().message).to.eql('Cet email est déjà utilisé'),
);
```

Pour les autres requêtes, vérifie le statut et le contenu utile (`_id` égal à la variable, champs modifiés, tableau contenant `courseId`, etc.).

### 4.4 Les 19 requêtes

| # | Requête | Corps | Attendu |
|---|---|---|---|
| 1 | `POST {{baseUrl}}/students` | `firstName`, `lastName`, `email: "{{studentEmail}}"`, `level: "ING3"`, `birthDate: "2004-05-15"` | `201` ; email en minuscules ; sauver `studentId` |
| 2 | `POST {{baseUrl}}/students` | même email `{{studentEmail}}` | `409` ; message `Cet email est déjà utilisé` |
| 3 | `POST {{baseUrl}}/students` | email `"pas-un-email"` | `400` |
| 4 | `GET {{baseUrl}}/students/{{studentId}}` | — | `200` ; `_id` = `studentId` |
| 5 | `GET {{baseUrl}}/students/000000000000000000000000` | — | `404` |
| 6 | `GET {{baseUrl}}/students/abc` | — | `400` |
| 7 | `POST {{baseUrl}}/courses` | `title`, `code: "{{courseCode}}"`, `credits: 4`, `teacher`, `semester: "S1"` | `201` ; code en majuscules ; sauver `courseId` |
| 8 | `POST {{baseUrl}}/courses` | même code `{{courseCode}}` | `409` |
| 9 | `POST {{baseUrl}}/courses` | `credits: 0` | `400` |
| 10 | `GET {{baseUrl}}/courses` | — | `200` ; tableau contenant `courseId` |
| 11 | `GET {{baseUrl}}/courses/{{courseId}}` | — | `200` ; `_id` = `courseId` |
| 12 | `GET {{baseUrl}}/courses/000000000000000000000000` | — | `404` |
| 13 | `GET {{baseUrl}}/courses/abc` | — | `400` |
| 14 | `PATCH {{baseUrl}}/courses/{{courseId}}` | `{ "credits": 5, "semester": "S2" }` | `200` ; `credits` = 5 ; `semester` = S2 ; `title` inchangé |
| 15 | `PATCH {{baseUrl}}/courses/{{courseId}}` | `{ "credits": 0 }` | `400` |
| 16 | `PATCH {{baseUrl}}/courses/000000000000000000000000` | `{ "semester": "S3" }` | `404` |
| 17 | `DELETE {{baseUrl}}/courses/{{courseId}}` | — | `200` ; `_id` = `courseId` |
| 18 | `GET {{baseUrl}}/courses/{{courseId}}` | — | `404` |
| 19 | `DELETE {{baseUrl}}/courses/{{courseId}}` | — | `404` |

**Bonus manuel (Swagger) :** créer un 2e cours, puis `PATCH` le 1er avec le `code` du 2e → `409`.

### 4.5 Exécuter et exporter

1. Démarre l'API (`npm run start:dev`).
2. Postman → collection → **Run** (Collection Runner) → itérations `1` → **Run**. Tout doit être vert. En cas d'échec, corrige d'abord **la première** requête rouge (les suivantes dépendent de `studentId`/`courseId`).
3. Exporte : menu `...` de la collection → **Export** → **Collection v2.1** → enregistre dans `docs/postman/plateforme_scolarite.postman_collection.json`.
4. Vérifie qu'aucun secret n'est présent (uniquement `http://localhost:3000` et des données de test), puis réimporte le fichier pour vérifier qu'il contient scripts et variables.

```bash
New-Item -ItemType Directory -Force docs/postman   # si besoin (PowerShell)
git add docs/postman/plateforme_scolarite.postman_collection.json
git commit -m "test(postman): ajouter la collection complète avec assertions"
git push
```

**Fini quand :** les 19 requêtes sont vertes et la collection est poussée.

---

## Étape 5 — Rapport de recette (≈ 20 min)

Relance le Collection Runner sur la collection **exportée**, deux fois de suite : elle doit rester verte. Rédige ensuite le rapport dans `docs/TESTS-POSTMAN.md` avec des résultats réels :

1. Date, environnement (`http://localhost:3000`, Atlas), version de Postman, commit testé (`git log -1 --oneline`).
2. Nombre de requêtes, d'assertions, de succès et d'échecs.
3. Tableau `# | Scénario | Attendu | Obtenu | Statut`.
4. Bugs trouvés et commits de correction (ou « aucun bug »).
5. Vérifications : `npm run build`, `npm run lint`, `npm test`, *Try it out* Swagger, `git ls-files .env` vide.
6. Conclusion : conforme au contrat, ou écarts restants à corriger.

```bash
git add docs/TESTS-POSTMAN.md
git commit -m "test: ajouter le rapport de recette Postman"
git push
```

**Fini quand :** le rapport est rempli avec de vrais résultats et poussé.

---

## Étape 6 — Scénario de démo (≈ 15 min)

Rédige `docs/DEMO.md` : un déroulé chronométré, avec les clics et les corps exacts. Reprends le guide d'équipe :

1. **Avant :** `npm run start:dev` lancé, Swagger et Postman ouverts, README et `API.md` prêts.
2. **Salmen (≈ 3 min) :** architecture, Swagger, `POST /students` (`201`, `409`, `400`), `GET` (`200`, `404`, `400`).
3. **Selim (≈ 3 min) :** `POST /courses` (`201`, `409`, `400`), `GET` liste et détail, `PATCH` (`200`), `DELETE` (`200`), `GET` après suppression (`404`), id invalide (`400`).
4. **Karim (≈ 2 min) :** Swagger complet, Collection Runner au vert, `API.md`, README, rapport, collections Atlas.

Répète le scénario une fois avec l'équipe et note ce qui coince.

```bash
git add docs/DEMO.md
git commit -m "docs(demo): ajouter le scénario de démonstration"
git push
```

**Fini quand :** `DEMO.md` est répété et validé par l'équipe.

## Terminé ?

- [ ] Swagger sur `/api` : tags `students` et `courses`, 7 routes, corps/exemples, paramètres, réponses d'erreur ; *Try it out* OK.
- [ ] README complet et exact ; `docs/API.md` conforme aux réponses réelles.
- [ ] Collection Postman versionnée, réimportable, verte deux fois de suite.
- [ ] `docs/TESTS-POSTMAN.md` rempli avec de vrais résultats ; `docs/DEMO.md` prêt et répété.
- [ ] Aucun secret dans Git ; `npm run build`, `npm run lint`, `npm test` passent ; commits poussés.

## Erreurs fréquentes

| Symptôme | Solution |
|---|---|
| `409` aux créations au 2e passage du Runner | Email/code statiques : utiliser les variables dynamiques. |
| `{{studentId}}` non résolu | La création a échoué ou n'a pas été exécutée avant : lancer la collection complète dans l'ordre. |
| `ECONNREFUSED` partout | Démarrer l'API (`npm run start:dev`). |
| `404` sur `/students` depuis Postman | `baseUrl` contient `/api` : mettre `http://localhost:3000`. |
| Corps JSON ignoré | Body → raw → JSON. |
| Swagger n'affiche pas un corps | Ajouter `@ApiProperty` dans le DTO ou vérifier `@Body() dto: MonDto`. |
| Scripts introuvables dans Postman | Onglet **Scripts → Pre-request / Post-response** (anciennement **Tests**). |
| Conflit en éditant un DTO | `git pull`, garder les deux modifications utiles, rebuilder, commit, push. |
| `npm test` échoue | Specs générées non adaptées : demander au propriétaire de les supprimer ou adapter. |

## Démo — ton passage et questions

**Ton passage (≈ 2 min) :** Swagger complet, Collection Runner au vert, explication de l'enchaînement `studentId`/`courseId` et des variables dynamiques, puis README, `API.md`, rapport et collections Atlas.

**Questions probables :**

- *Swagger ou Postman ?* Swagger documente et permet d'essayer à la main ; Postman automatise des scénarios avec assertions (statuts + corps), y compris les erreurs, et se rejoue.
- *Pourquoi tester les cas d'erreur ?* Pour vérifier qu'aucune saisie invalide, aucun identifiant mal formé et aucun doublon ne produit de `500`, et que les `400`/`404`/`409` respectent le contrat.
- *Comment les tests sont-ils rejouables ?* Email et code uniques régénérés avec `Date.now()` en pré-requête ; identifiants créés stockés dans des variables de collection.
- *Que vérifie une assertion Postman ?* Le code HTTP et le contenu JSON (`_id`, champ modifié, message d'erreur) via `pm.test` et `pm.expect`.
- *Comment sais-tu que la doc est à jour ?* Chaque exemple de `docs/API.md` et chaque test Postman est exécuté contre l'API réelle avant la démo.
