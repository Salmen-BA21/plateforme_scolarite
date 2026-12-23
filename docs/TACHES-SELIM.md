# Tâche — Selim : module `courses` (CRUD complet)

> **Mission :** développer `GET /courses`, `GET /courses/:id`, `POST /courses`, `PATCH /courses/:id`, `DELETE /courses/:id`.
> **Barème :** CRUD du module principal (4 pts) + une partie de l'architecture (module, schéma, DTO).
> **À lire avant :** [`GUIDE-EQUIPE.md`](./GUIDE-EQUIPE.md) et [`CONTRAT-API.md`](./CONTRAT-API.md).
> **Temps total estimé :** ≈ 1 h 45 – 2 h.
>
> **Commence maintenant :** attends le message « socle poussé » de Salmen, puis fais l'étape 1.

## Ton parcours (6 étapes)

| # | Étape | Durée | Fini quand… |
|---|---|---|---|
| 1 | Récupérer le socle et générer le module | 10 min | L'app démarre, `/api` s'ouvre |
| 2 | Écrire le schéma Mongoose | 15 min | `course.schema.ts` créé |
| 3 | Écrire les DTO | 15 min | `CreateCourseDto` et `UpdateCourseDto` créés |
| 4 | Configurer le module et l'enregistrer | 10 min | `CoursesModule` dans `app.module.ts` |
| 5 | Écrire le service | 25 min | Les 5 opérations sont codées |
| 6 | Écrire le contrôleur, tester, pousser | 35 min | 17 tests OK + build/lint/test + push |

**Tu dois savoir expliquer :**

- Les 5 opérations CRUD, leurs méthodes HTTP et leurs statuts (`200`, `201`, `400`, `404`, `409`).
- Pourquoi `PATCH` plutôt que `PUT`, et ce que fait `PartialType(CreateCourseDto)`.
- Le rôle de `{ new: true, runValidators: true }` dans `findByIdAndUpdate`.
- Comment `code` unique + normalisation en majuscules donnent `409`, en `POST` comme en `PATCH`.
- Pourquoi un identifiant `abc` donne `400` et un identifiant valide inexistant donne `404`.

**Fichiers que tu possèdes :** `src/courses/**` + l'ajout de `CoursesModule` dans `src/app.module.ts`.

Ne touche pas à `src/students/**`, `src/main.ts`, `.env`, ni aux livrables de Karim. `src/app.module.ts` est partagé : fais `git pull` juste avant de l'éditer.

---

## Étape 1 — Récupérer le socle et générer le module (≈ 10 min)

Attends le message de Salmen disant que le socle est poussé, puis :

```bash
git pull
npm install --legacy-peer-deps
npm run start:dev    # l'application doit démarrer et /api doit s'ouvrir
```

Si ça ne démarre pas, préviens Salmen avant de continuer.

Génère le module :

```bash
npx nest g resource courses
```

Choisis **REST API** puis **Yes**. Ensuite :

- supprime `entities/course.entity.ts` et les `.spec.ts` générés (inutiles ou cassés) ;
- remplace `dto/create-course.dto.ts`, `dto/update-course.dto.ts`, `courses.service.ts`, `courses.controller.ts` par les codes ci-dessous ;
- crée `src/courses/schemas/course.schema.ts`.

> Le projet est en **ESM** : chaque import relatif finit par `.js` (ex. `./courses.service.js`).

**Fini quand :** l'app démarre et `/api` s'ouvre.

---

## Étape 2 — Schéma Mongoose (≈ 15 min)

### `src/courses/schemas/course.schema.ts`

```ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CourseDocument = HydratedDocument<Course>;

@Schema()
export class Course {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ required: true, min: 1 })
  credits: number;

  @Prop({ required: true, trim: true })
  teacher: string;

  @Prop({ required: true, trim: true })
  semester: string;
}

export const CourseSchema = SchemaFactory.createForClass(Course);
```

`unique: true` crée l'index unique ; `uppercase: true` normalise le code. La collection s'appelle `courses`. Le caractère entier de `credits` est contrôlé par le DTO ; le schéma impose le minimum `1`.

**Fini quand :** le schéma est créé avec les imports `.js`.

---

## Étape 3 — DTO (≈ 15 min)

### `src/courses/dto/create-course.dto.ts`

```ts
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateCourseDto {
  @ApiProperty({ example: 'Développement Web (Backend)' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'INF301' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 4, description: 'Nombre de crédits (entier ≥ 1)' })
  @IsInt()
  @Min(1)
  credits: number;

  @ApiProperty({ example: 'Safa Ziedi' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  teacher: string;

  @ApiProperty({ example: 'S1' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  semester: string;
}
```

`@Transform` nettoie les espaces avant validation et met le code en majuscules (`inf301` → `INF301`). `@IsInt()` refuse `2.5` et `"4"` ; `@Min(1)` refuse `0` et les négatifs. `@ApiProperty` documente chaque champ dans Swagger.

### `src/courses/dto/update-course.dto.ts`

```ts
import { PartialType } from '@nestjs/swagger';
import { CreateCourseDto } from './create-course.dto.js';

// Tous les champs deviennent optionnels, en validation et dans Swagger.
export class UpdateCourseDto extends PartialType(CreateCourseDto) {}
```

Un `PATCH` avec `{ "credits": 5 }` est valide ; `{ "credits": 0 }` reste refusé.

**Fini quand :** les deux DTO sont créés.

---

## Étape 4 — Module et enregistrement (≈ 10 min)

### `src/courses/courses.module.ts`

```ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CoursesController } from './courses.controller.js';
import { CoursesService } from './courses.service.js';
import { Course, CourseSchema } from './schemas/course.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Course.name, schema: CourseSchema }]),
  ],
  controllers: [CoursesController],
  providers: [CoursesService],
})
export class CoursesModule {}
```

### `src/app.module.ts`

```bash
git pull    # récupérer la dernière version avant d'éditer
```

Ajoute `import { CoursesModule } from './courses/courses.module.js';` et `CoursesModule` dans les `imports`, après `StudentsModule`. Si le générateur l'a déjà ajouté, vérifie qu'il n'apparaît qu'une fois. En cas de conflit, garde `StudentsModule` et `CoursesModule`.

**Fini quand :** `CoursesModule` est enregistré une seule fois.

---

## Étape 5 — Service (≈ 25 min)

### `src/courses/courses.service.ts`

```ts
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';
import { Course } from './schemas/course.schema.js';

@Injectable()
export class CoursesService {
  constructor(
    @InjectModel(Course.name) private readonly courseModel: Model<Course>,
  ) {}

  async findAll() {
    return this.courseModel.find().exec();
  }

  async findOne(id: string) {
    this.assertValidId(id);
    const course = await this.courseModel.findById(id).exec();
    if (!course) {
      throw new NotFoundException('Cours introuvable');
    }
    return course;
  }

  async create(createCourseDto: CreateCourseDto) {
    await this.assertCodeAvailable(createCourseDto.code);
    try {
      return await this.courseModel.create(createCourseDto);
    } catch (error) {
      this.rethrowDuplicateCode(error);
      throw error;
    }
  }

  async update(id: string, updateCourseDto: UpdateCourseDto) {
    this.assertValidId(id);
    try {
      const course = await this.courseModel
        .findByIdAndUpdate(id, updateCourseDto, {
          new: true,           // renvoie le document APRÈS modification
          runValidators: true, // applique les validateurs du schéma
        })
        .exec();
      if (!course) {
        throw new NotFoundException('Cours introuvable');
      }
      return course;
    } catch (error) {
      this.rethrowDuplicateCode(error);
      throw error;
    }
  }

  async remove(id: string) {
    this.assertValidId(id);
    const course = await this.courseModel.findByIdAndDelete(id).exec();
    if (!course) {
      throw new NotFoundException('Cours introuvable');
    }
    return course; // document supprimé, renvoyé en 200
  }

  private assertValidId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Identifiant invalide');
    }
  }

  private async assertCodeAvailable(code: string): Promise<void> {
    const existing = await this.courseModel.findOne({ code }).exec();
    if (existing) {
      throw new ConflictException('Ce code de cours est déjà utilisé');
    }
  }

  private rethrowDuplicateCode(error: unknown): void {
    if ((error as { code?: number }).code === 11000) {
      throw new ConflictException('Ce code de cours est déjà utilisé');
    }
  }
}
```

**À comprendre :**

- Sans `new: true`, `findByIdAndUpdate` renvoie l'ancien document : le `PATCH` semblerait ne rien changer.
- `runValidators: true` fait respecter `min: 1` lors d'un `PATCH` (Mongoose ne relance pas les validateurs de mise à jour par défaut).
- Un `PATCH` qui prend le code d'un autre cours déclenche l'erreur `11000` → `409` via `rethrowDuplicateCode`.
- Les exceptions Nest levées dans le `try` traversent le `catch` sans être modifiées.

**Fini quand :** les 5 opérations et les 3 méthodes privées sont écrites.

---

## Étape 6 — Contrôleur, tests et push (≈ 35 min)

### 6.1 `src/courses/courses.controller.ts`

```ts
import {
  Body, Controller, Delete, Get, Param, Patch, Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse,
  ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags,
} from '@nestjs/swagger';
import { CoursesService } from './courses.service.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';

@ApiTags('courses')
@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  @ApiOperation({ summary: 'Lister tous les cours' })
  @ApiOkResponse({ description: 'Liste des cours' })
  findAll() {
    return this.coursesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulter un cours par son identifiant' })
  @ApiParam({ name: 'id', description: 'Identifiant MongoDB du cours', example: '665f1c2a9b1e4a0012345679' })
  @ApiOkResponse({ description: 'Le cours trouvé' })
  @ApiBadRequestResponse({ description: 'Identifiant mal formé' })
  @ApiNotFoundResponse({ description: 'Cours introuvable' })
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Créer un cours' })
  @ApiCreatedResponse({ description: 'Le cours créé' })
  @ApiBadRequestResponse({ description: 'Corps de requête invalide' })
  @ApiConflictResponse({ description: 'Code de cours déjà utilisé' })
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier partiellement un cours' })
  @ApiParam({ name: 'id', description: 'Identifiant MongoDB du cours', example: '665f1c2a9b1e4a0012345679' })
  @ApiOkResponse({ description: 'Le cours modifié' })
  @ApiBadRequestResponse({ description: 'Corps ou identifiant invalide' })
  @ApiNotFoundResponse({ description: 'Cours introuvable' })
  @ApiConflictResponse({ description: 'Code de cours déjà utilisé' })
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.coursesService.update(id, updateCourseDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un cours' })
  @ApiParam({ name: 'id', description: 'Identifiant MongoDB du cours', example: '665f1c2a9b1e4a0012345679' })
  @ApiOkResponse({ description: 'Le cours supprimé' })
  @ApiBadRequestResponse({ description: 'Identifiant mal formé' })
  @ApiNotFoundResponse({ description: 'Cours introuvable' })
  remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }
}
```

`POST` renvoie `201` par défaut ; `GET`, `PATCH` et `DELETE` renvoient `200`.

**Fini quand :** `npm run start:dev` compile et le tag **courses** apparaît dans Swagger.

### 6.2 Tester dans Swagger (`/api`, tag **courses**)

Coche au fur et à mesure. **17 tests :**

**Créer et normaliser (5 tests)**

- [ ] `POST /courses` valide avec `code: "inf301"` → `201`, code `INF301`, `_id` présent.
- [ ] Même code, même en minuscules → `409` — `Ce code de cours est déjà utilisé`.
- [ ] `POST` avec `credits: 0`, puis `2.5`, puis `"4"` → `400` à chaque fois.
- [ ] `POST` sans `title` ou avec un champ inconnu → `400`.
- [ ] `POST` d'un 2e cours valide (`INF302`) → `201`.

**Lire (4 tests)**

- [ ] `GET /courses` → `200`, tableau avec les cours créés.
- [ ] `GET /courses/{id}` → `200`.
- [ ] `GET /courses/000000000000000000000000` → `404` — `Cours introuvable`.
- [ ] `GET /courses/abc` → `400` — `Identifiant invalide`.

**Modifier (4 tests)**

- [ ] `PATCH /courses/{id}` avec `{ "credits": 5, "semester": "S2" }` → `200`, autres champs inchangés.
- [ ] `PATCH /courses/{id}` avec `{ "credits": 0 }` ou un champ inconnu → `400`.
- [ ] `PATCH` du 2e cours avec `{ "code": "INF301" }` → `409`.
- [ ] `PATCH /courses/000000000000000000000000` valide → `404`.

**Supprimer et vérifier (4 tests)**

- [ ] `DELETE /courses/{id}` → `200`, document supprimé renvoyé.
- [ ] `GET /courses/{id}` après suppression → `404`.
- [ ] `DELETE` le même id une seconde fois → `404`.
- [ ] `POST /students` et `GET /students/:id` fonctionnent toujours.

Vérifie aussi la collection `courses` dans Atlas.

### 6.3 Finitions et push

```bash
npm run build
npm run lint
npm test
git status
git add .
git commit -m "feat(courses): ajouter le schéma, les DTO et le CRUD complet"
git pull
git push
```

Supprime les `.spec.ts` générés non adaptés. Préviens Karim quand le module est poussé et testé.

**Fini quand :** les 17 tests passent, build/lint/test sont verts et tout est poussé.

## Terminé ?

- [ ] `CoursesModule` est enregistré et l'application démarre.
- [ ] Les 5 routes respectent les statuts du contrat.
- [ ] Doublons de code → `409` en `POST` et `PATCH` ; identifiant invalide → `400` ; cours absent → `404` ; jamais de `500`.
- [ ] Students fonctionne toujours.
- [ ] `npm run build`, `npm run lint`, `npm test` passent ; commits poussés.

## Erreurs fréquentes

| Symptôme | Solution |
|---|---|
| `PATCH` renvoie l'ancien document | Ajouter `{ new: true }` à `findByIdAndUpdate`. |
| `PATCH` avec `credits: 0` passe | Ajouter `{ runValidators: true }` ; le DTO refuse déjà `0`. |
| Code dupliqué → `500` | Vérifier le `try/catch`, `rethrowDuplicateCode` et l'index `unique`. |
| `GET /courses/abc` → `500` | Ajouter `this.assertValidId(id)`. |
| Cours inexistant → `500` | Ajouter `if (!course) throw new NotFoundException(...)`. |
| Champ inconnu accepté | `ValidationPipe` global absent : vérifier `main.ts` avec Salmen. |
| Conflit dans `app.module.ts` | `git pull`, garder `StudentsModule` et `CoursesModule`, rebuilder, commit, push. |
| `ERR_MODULE_NOT_FOUND` | Import relatif sans `.js`. |
| `npm test` échoue | Supprimer ou réécrire les specs générées. |

## Démo — ton passage (≈ 3 min)

**Déroulé :**

1. Présente le module en une phrase.
2. `POST /courses` → `201`, puis doublon → `409`, `credits: 0` → `400`.
3. `GET /courses`, `GET /courses/:id`.
4. `PATCH` partiel → `200`.
5. `DELETE` → `200`, puis `GET` après suppression → `404`.
6. Identifiant `abc` → `400`.

**Questions probables :**

- *Pourquoi `PATCH` et pas `PUT` ?* Le brief autorise les deux. `PATCH` modifie partiellement sans renvoyer tout le document ; `PartialType` garde les règles de validation.
- *À quoi servent `new: true` et `runValidators: true` ?* Renvoyer le document après modification et appliquer les validateurs Mongoose lors de la mise à jour.
- *Comment est gérée l'unicité du code ?* Majuscules dans le DTO et le schéma, index unique, vérification à la création, interception de `11000` en création et modification → `409`.
- *Pourquoi la logique n'est-elle pas dans le contrôleur ?* Séparation des responsabilités : le contrôleur traduit HTTP ↔ service ; la logique est dans le service, testable et réutilisable.
- *Que renvoie `DELETE` ?* Le document supprimé en `200` ; un second `DELETE` renvoie `404`.
