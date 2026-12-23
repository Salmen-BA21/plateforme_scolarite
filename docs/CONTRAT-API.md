# Contrat d'API — Plateforme Scolarité

> **Source de vérité de l'équipe** (version 1.0). On code et on teste à partir de ce document.
> Toute modification se valide à trois, puis se reporte ici et dans `docs/API.md`.

**Les 5 règles qui décident tout :**

1. **URL** : `http://localhost:3000` · Swagger sur `/api` · **aucun préfixe global** — routes `/students` et `/courses`.
2. **Identifiant mal formé** (`abc`) → **`400`**. **Identifiant valide mais inexistant** (`000000000000000000000000`) → **`404`**.
3. **Doublon** (email étudiant ou code de cours) → **`409`**.
4. **`PATCH`** = modification partielle (champs absents inchangés) ; **`DELETE`** → `200` avec le document supprimé.
5. **Champ inconnu ou invalide** → **`400`**. Aucun scénario prévu ne doit renvoyer `500`.

## 1. Conventions

| Élément | Valeur |
|---|---|
| URL locale | `http://localhost:3000` |
| Swagger | `http://localhost:3000/api` |
| Préfixe global | **Aucun** — routes `/students` et `/courses` |
| Format | JSON, `Content-Type: application/json` |
| Base MongoDB | Atlas, base `plateforme_scolarite` |
| Authentification | Aucune (non demandée) |

> **Ne jamais écrire `app.setGlobalPrefix('api')`** : Swagger est sur `/api`, les routes métier restent à la racine.

**Codes HTTP :**

| Code | Quand |
|---|---|
| `200` | Lecture, modification, suppression réussies |
| `201` | Création réussie (`POST`) |
| `400` | Corps invalide, champ inconnu, type incorrect, identifiant mal formé |
| `404` | Ressource inexistante (identifiant valide) |
| `409` | Email étudiant ou code de cours déjà utilisé |
| `500` | Erreur serveur — ne doit jamais apparaître dans les scénarios prévus |

**Format d'erreur simple :**

```json
{ "message": "Étudiant introuvable", "error": "Not Found", "statusCode": 404 }
```

**Erreur de validation (`400`) :** `message` est un tableau, par exemple `["email must be an email"]`.

**Validation en 5 points :**

- Un DTO par corps : `CreateStudentDto`, `CreateCourseDto`, `UpdateCourseDto`.
- `ValidationPipe` global : `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`.
- Champ inconnu = refusé. `@Transform` s'applique **avant** validation.
- Champs texte nettoyés (`trim`).
- Schéma Mongoose en deuxième couche : `required`, `unique`, `min`, `trim`, `lowercase`/`uppercase`.

**Mise à jour des cours :** `PATCH` (partiel), pas `PUT`.

---

## 2. Students — collection `students`

### Champs

| Champ | Type JSON | Requis | Règles | Exemple |
|---|---|---|---|---|
| `firstName` | string | oui | Non vide, espaces supprimés | `"Salmen"` |
| `lastName` | string | oui | Non vide, espaces supprimés | `"Ben Ammar"` |
| `email` | string | oui | Email valide, **minuscules**, **unique** | `"salmen.etudiant@example.com"` |
| `level` | string | oui | Non vide, espaces supprimés | `"ING3"` |
| `birthDate` | string ISO 8601 | oui | Date valide, stockée en `Date` | `"2004-05-15"` |

Réponse : `_id` et `__v` générés par MongoDB. `birthDate` revient en ISO UTC : `"2004-05-15T00:00:00.000Z"`.

### Routes (2 seulement)

| Méthode | Route | Rôle | Succès | Erreurs |
|---|---|---|---|---|
| `POST` | `/students` | Créer un étudiant | `201` | `400`, `409` |
| `GET` | `/students/:id` | Consulter un étudiant | `200` | `400`, `404` |

Pas de liste, pas de `PATCH`, pas de `DELETE` pour Students.

### `POST /students`

```json
{
  "firstName": "Salmen",
  "lastName": "Ben Ammar",
  "email": "Salmen.Etudiant@Example.com",
  "level": "ING3",
  "birthDate": "2004-05-15"
}
```

Réponse `201` (email normalisé en minuscules) :

```json
{
  "firstName": "Salmen",
  "lastName": "Ben Ammar",
  "email": "salmen.etudiant@example.com",
  "level": "ING3",
  "birthDate": "2004-05-15T00:00:00.000Z",
  "_id": "665f1c2a9b1e4a0012345678",
  "__v": 0
}
```

| Erreur | Statut | Exemple de message |
|---|---|---|
| Champ manquant, email invalide, date invalide, champ inconnu | `400` | messages de validation |
| Email déjà utilisé (même à une autre casse) | `409` | `Cet email est déjà utilisé` |

### `GET /students/:id`

- `200` avec le document.
- `400` (`Identifiant invalide`).
- `404` (`Étudiant introuvable`).

---

## 3. Courses — collection `courses`

### Champs

| Champ | Type JSON | Requis | Règles | Exemple |
|---|---|---|---|---|
| `title` | string | oui | Non vide, espaces supprimés | `"Développement Web (Backend)"` |
| `code` | string | oui | **Majuscules**, **unique** | `"INF301"` |
| `credits` | number | oui | Entier **≥ 1** | `4` |
| `teacher` | string | oui | Non vide, espaces supprimés | `"Safa Ziedi"` |
| `semester` | string | oui | Non vide, espaces supprimés | `"S1"` |

### Routes (5)

| Méthode | Route | Rôle | Succès | Erreurs |
|---|---|---|---|---|
| `GET` | `/courses` | Lister tous les cours | `200` | — |
| `GET` | `/courses/:id` | Consulter un cours | `200` | `400`, `404` |
| `POST` | `/courses` | Créer un cours | `201` | `400`, `409` |
| `PATCH` | `/courses/:id` | Modifier partiellement | `200` | `400`, `404`, `409` |
| `DELETE` | `/courses/:id` | Supprimer | `200` (document supprimé) | `400`, `404` |

### `POST /courses`

```json
{
  "title": "Développement Web (Backend)",
  "code": "inf301",
  "credits": 4,
  "teacher": "Safa Ziedi",
  "semester": "S1"
}
```

Réponse `201` (code en majuscules) :

```json
{
  "title": "Développement Web (Backend)",
  "code": "INF301",
  "credits": 4,
  "teacher": "Safa Ziedi",
  "semester": "S1",
  "_id": "665f1c2a9b1e4a0012345679",
  "__v": 0
}
```

| Erreur | Statut |
|---|---|
| Champ manquant, `credits` non entier ou `< 1`, `"4"` en chaîne, champ inconnu | `400` |
| Code déjà utilisé (même à une autre casse) | `409` (`Ce code de cours est déjà utilisé`) |

### `GET /courses` et `GET /courses/:id`

- `GET /courses` → `200` avec un tableau (`[]` si vide).
- `GET /courses/:id` → `200` ; `400` (`Identifiant invalide`) ; `404` (`Cours introuvable`).

### `PATCH /courses/:id`

Corps = n'importe quel sous-ensemble des champs de création (`UpdateCourseDto` = `PartialType(CreateCourseDto)`). Les champs absents ne changent pas.

```json
{ "credits": 5, "semester": "S2" }
```

Réponse `200` : le cours complet **après** modification.
Erreurs : `400` (corps ou identifiant invalide), `404` (cours inexistant), `409` (code déjà utilisé par un autre cours).

### `DELETE /courses/:id`

- `200` avec directement le document supprimé (pas d'enveloppe `message`).
- `400` (identifiant mal formé) ; `404` (cours inexistant ou déjà supprimé).

---

## 4. Teachers — collection `teachers`

### Champs

| Champ | Type JSON | Requis | Règles | Exemple |
|---|---|---|---|---|
| `firstName` | string | oui | Non vide, espaces supprimés | `"Safa"` |
| `lastName` | string | oui | Non vide, espaces supprimés | `"Ziedi"` |
| `email` | string | oui | Email valide, **minuscules**, **unique** | `"safa.ziedi@example.com"` |
| `specialty` | string | oui | Non vide, espaces supprimés | `"Développement Web"` |

Réponse : `_id` et `__v` générés par MongoDB.

### Routes (2 seulement)

| Méthode | Route | Rôle | Succès | Erreurs |
|---|---|---|---|---|
| `POST` | `/teachers` | Créer un enseignant | `201` | `400`, `409` |
| `GET` | `/teachers/:id` | Consulter un enseignant | `200` | `400`, `404` |

Pas de liste, pas de `PATCH`, pas de `DELETE` pour Teachers.

### `POST /teachers`

```json
{
  "firstName": "Safa",
  "lastName": "Ziedi",
  "email": "SAFA.ZIEDI@Example.com",
  "specialty": "Développement Web"
}
```

Réponse `201` (email normalisé en minuscules) :

```json
{
  "firstName": "Safa",
  "lastName": "Ziedi",
  "email": "safa.ziedi@example.com",
  "specialty": "Développement Web",
  "_id": "665f1c2a9b1e4a001234567a",
  "__v": 0
}
```

| Erreur | Statut | Exemple de message |
|---|---|---|
| Champ manquant, email invalide, champ inconnu | `400` | messages de validation |
| Email déjà utilisé (même à une autre casse) | `409` | `Cet email est déjà utilisé` |

### `GET /teachers/:id`

- `200` avec le document.
- `400` (`Identifiant invalide`).
- `404` (`Enseignant introuvable`).

## 5. Règles transverses

- **Unicité :** email en minuscules, code en majuscules (DTO + schéma). Index unique MongoDB ; le service intercepte `code === 11000` et renvoie `409`, y compris en `PATCH`.
- **Identifiants :** `Types.ObjectId.isValid(id)` avant `findOne`, `update`, `remove` → `400` sinon. Mongoose ne trouve rien → `404`. Aucun `CastError` ni `ValidationError` Mongoose ne doit finir en `500`.
- **Hors périmètre :** authentification, rôles, front-end, liste des étudiants, pagination, recherche, tri, filtres, `PUT`.

## 5. Checklist de test (21 scénarios)

Coche chaque ligne dans Swagger ou Postman. Si une ligne échoue, corrige-la avant de passer à la suivante.

**Students (6 scénarios)**

- [ ] 1. `POST /students` — étudiant valide → `201`
- [ ] 2. `POST /students` — email déjà utilisé → `409`
- [ ] 3. `POST /students` — corps invalide → `400`
- [ ] 4. `GET /students/:id` — étudiant existant → `200`
- [ ] 5. `GET /students/:id` — identifiant inexistant → `404`
- [ ] 6. `GET /students/:id` — identifiant mal formé → `400`

**Courses — création et lecture (7 scénarios)**

- [ ] 7. `POST /courses` — cours valide → `201`
- [ ] 8. `POST /courses` — code déjà utilisé → `409`
- [ ] 9. `POST /courses` — corps invalide → `400`
- [ ] 10. `GET /courses` — liste → `200`
- [ ] 11. `GET /courses/:id` — cours existant → `200`
- [ ] 12. `GET /courses/:id` — identifiant inexistant → `404`
- [ ] 13. `GET /courses/:id` — identifiant mal formé → `400`

**Courses — modification et suppression (4 scénarios)**

- [ ] 14. `PATCH /courses/:id` — modification partielle valide → `200`
- [ ] 15. `PATCH /courses/:id` — corps invalide → `400`
- [ ] 16. `DELETE /courses/:id` — suppression → `200`
- [ ] 17. `GET /courses/:id` — cours supprimé → `404`

**Teachers (4 scénarios)**

- [ ] 18. `POST /teachers` — enseignant valide → `201`
- [ ] 19. `POST /teachers` — email déjà utilisé → `409`
- [ ] 20. `GET /teachers/:id` — enseignant existant → `200`
- [ ] 21. `GET /teachers/:id` — identifiant mal formé → `400`

La collection Postman reprend et complète cette liste (`docs/TACHES-KARIM.md`).
