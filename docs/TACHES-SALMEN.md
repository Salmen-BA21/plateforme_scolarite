# Tâche — Salmen : socle technique + module `students`

> **Mission :** configurer le projet (`.env`, MongoDB Atlas, validation, Swagger) et développer `POST /students` et `GET /students/:id`.
> **Barème :** architecture et base de données (7 pts) + module secondaire (2 pts). Tu es aussi le propriétaire du dépôt.
> **À lire avant :** [`GUIDE-EQUIPE.md`](./GUIDE-EQUIPE.md) et [`CONTRAT-API.md`](./CONTRAT-API.md).
> **Temps total estimé :** ≈ 2 h 30 – 3 h.
>
> **Commence maintenant :** étape 1 (≈ 10 min). Elle débloque Selim et Karim.

## Ton parcours (6 étapes)

| # | Étape | Durée | Fini quand… |
|---|---|---|---|
| 1 | Pousser les guides et inviter l'équipe | 10 min | Docs sur `main`, Selim et Karim collaborateurs |
| 2 | Créer Atlas et les fichiers `.env` | 15 min | `.env` ignoré par Git, cluster prêt |
| 3 | Installer les dépendances et configurer le socle | 30 min | L'API démarre et `/api` s'ouvre |
| 4 | Générer Students + schéma + DTO | 30 min | Schéma et DTO écrits, imports `.js` |
| 5 | Écrire module, service, contrôleur | 45 min | `POST` et `GET` Students compilent |
| 6 | Tester, nettoyer, pousser | 20 min | 7 tests OK + build/lint/test + push |

**Tu dois savoir expliquer :**

- Le trajet d'une requête : module → contrôleur → service → modèle Mongoose → MongoDB.
- `ConfigModule` / `ConfigService` et la différence entre `MongooseModule.forRootAsync` (connexion globale) et `forFeature` (modèle d'un module).
- Pourquoi un DTO **et** un schéma Mongoose : validation de l'entrée (`400`) + structure et contraintes en base.
- Le rôle de `whitelist`, `forbidNonWhitelisted` et `transform` dans `ValidationPipe`.
- Comment `email` unique + interception de l'erreur `11000` donnent un `409`, et pourquoi `abc` donne `400` alors qu'un identifiant valide inexistant donne `404`.

**Fichiers que tu possèdes :** `.env.example`, `.env` (local), `package.json`, `package-lock.json`, `src/main.ts`, `src/app.module.ts`, `src/students/**`.

Ne touche pas à `src/courses/**` (Selim), ni à `README.md`, `docs/API.md`, `docs/postman/**` (Karim). Tu commites les guides `docs/` au démarrage.

---

## Étape 1 — Pousser les guides et inviter l'équipe (≈ 10 min)

Le dépôt `Salmen-BA21/plateforme_scolarite` existe avec le starter NestJS. Travaille dans le clone `plateforme_scolarite`, **pas** dans l'ancien dossier `plateforme_e-commerce`.

1. Vérifie ton identité Git :

```bash
git config user.name
git config user.email
```

Si vide :

```bash
git config user.name "Salmen Ben Ammar"
git config user.email "ton-email-github@example.com"
```

2. Commit et pousse les guides :

```bash
git pull
git add docs/
git commit -m "docs: ajouter le guide d'équipe, le contrat et les guides de tâches"
git push
```

3. Sur GitHub : **Settings → Collaborators → Add people** → ajoute Selim et Karim avec l'accès *Write*.

**Fini quand :** les guides sont sur `main`, et Selim et Karim sont collaborateurs.

---

## Étape 2 — Créer Atlas et les fichiers `.env` (≈ 15 min)

1. Crée un cluster gratuit **M0** sur <https://www.mongodb.com/cloud/atlas>.
2. **Database Access → Add New Database User** : crée un utilisateur et un mot de passe fort.
3. **Network Access → Add IP Address** : ajoute ton IP actuelle. Selim et Karim ajouteront la leur. `0.0.0.0/0` dépanne pour la démo mais expose la base : à éviter durablement.
4. **Connect → Drivers** : copie l'URI `mongodb+srv://...` et ajoute la base avant le `?` : `...mongodb.net/plateforme_scolarite?retryWrites=true&w=majority`.
5. Partage l'URI complète avec Selim et Karim par un canal privé. **Jamais dans Git.**

> Mot de passe avec caractères spéciaux (`@`, `#`, `%`…) : encode-les dans l'URI (`@` → `%40`, `#` → `%23`).

Crée `.env.example` (versionné, sans secret) :

```dotenv
PORT=3000
MONGODB_URI=mongodb+srv://UTILISATEUR:MOT_DE_PASSE@cluster0.xxxxx.mongodb.net/plateforme_scolarite?retryWrites=true&w=majority
```

Crée `.env` avec les vraies valeurs, puis vérifie qu'il est ignoré :

```bash
git check-ignore -v .env
```

**Fini quand :** `.gitignore` ignore `.env` et Atlas est accessible.

---

## Étape 3 — Installer les dépendances et configurer le socle (≈ 30 min)

### 3.1 Dépendances

```bash
npm pkg set name=plateforme_scolarite
npm install --legacy-peer-deps
npm install @nestjs/config @nestjs/mongoose mongoose @nestjs/swagger class-validator class-transformer --legacy-peer-deps
```

- `@nestjs/config` → `.env`.
- `@nestjs/mongoose` + `mongoose` → MongoDB.
- `@nestjs/swagger` → documentation.
- `class-validator` + `class-transformer` → DTO et `@Transform`.
- `--legacy-peer-deps` est demandé par le brief.

### 3.2 `src/app.module.ts`

```ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // charge .env partout
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

`forRootAsync` attend `ConfigModule` ; `getOrThrow` échoue au démarrage avec un message clair si `MONGODB_URI` manque. `StudentsModule` sera ajouté à l'étape 5.

### 3.3 `src/main.ts`

```ts
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,             // retire les champs non déclarés dans le DTO
      forbidNonWhitelisted: true,  // et renvoie 400 s'il y en avait
      transform: true,             // instancie le DTO et applique les @Transform
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('API Plateforme Scolarité')
    .setDescription('API REST de gestion des étudiants et des cours')
    .setVersion('1.0')
    .addTag('students', 'Gestion des étudiants')
    .addTag('courses', 'Gestion des cours')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document); // Swagger sur /api

  await app.listen(Number(config.get('PORT') ?? 3000));
}

await bootstrap();
```

> **Interdit :** `app.setGlobalPrefix('api')`. Swagger est sur `/api`, les routes restent `/students` et `/courses`.

### 3.4 Checkpoint : l'API démarre et Swagger s'ouvre

```bash
npm run start:dev
```

Ouvre <http://localhost:3000/api> : la page Swagger doit s'afficher.

Puis pousse le socle pour que Selim puisse avancer :

```bash
npm run build
git add .
git commit -m "chore: configurer le projet, MongoDB, la validation et Swagger"
git push
```

**Fini quand :** `/api` s'affiche et le commit du socle est poussé. Préviens Selim.

---

## Étape 4 — Générer Students + schéma + DTO (≈ 30 min)

```bash
npx nest g resource students
```

Choisis **REST API** puis **Yes** (points d'entrée CRUD).

Ensuite :

- supprime `dto/update-student.dto.ts`, `entities/student.entity.ts` et les `.spec.ts` générés (inutiles ou cassés pour Students) ;
- remplace `create-student.dto.ts`, `students.service.ts`, `students.controller.ts` par les codes ci-dessous ;
- crée `src/students/schemas/student.schema.ts`.

> Le projet est en **ESM** : tous les imports relatifs finissent par `.js` (ex. `./students.service.js`). Ajoute-le si le générateur l'a omis.

### 4.1 Schéma — `src/students/schemas/student.schema.ts`

```ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type StudentDocument = HydratedDocument<Student>;

@Schema()
export class Student {
  @Prop({ required: true, trim: true })
  firstName: string;

  @Prop({ required: true, trim: true })
  lastName: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, trim: true })
  level: string;

  @Prop({ required: true })
  birthDate: Date; // Mongoose convertit la chaîne ISO en Date
}

export const StudentSchema = SchemaFactory.createForClass(Student);
```

`unique: true` crée un index unique MongoDB ; `lowercase: true` normalise l'email. La collection s'appelle `students`.

### 4.2 DTO — `src/students/dto/create-student.dto.ts`

```ts
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateStudentDto {
  @ApiProperty({ example: 'Salmen' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Ben Ammar' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'salmen.etudiant@example.com' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'ING3' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  level: string;

  @ApiProperty({ example: '2004-05-15', description: 'Date ISO 8601' })
  @IsDateString()
  birthDate: string;
}
```

- `@ApiProperty` : exemple et type dans Swagger. Sans lui, le corps apparaît vide.
- `@Transform` s'applique **avant** la validation : `"   "` devient `""` et échoue à `@IsNotEmpty` ; l'email passe en minuscules.
- `@IsDateString()` accepte une date ISO valide ; on garde `string` dans le DTO, Mongoose stocke une `Date`.

**Fini quand :** le schéma et le DTO sont créés, avec les imports `.js`.

---

## Étape 5 — Écrire module, service, contrôleur (≈ 45 min)

### 5.1 `src/students/students.module.ts`

```ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Student, StudentSchema } from './schemas/student.schema.js';
import { StudentsController } from './students.controller.js';
import { StudentsService } from './students.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Student.name, schema: StudentSchema }]),
  ],
  controllers: [StudentsController],
  providers: [StudentsService],
})
export class StudentsModule {}
```

### 5.2 `src/students/students.service.ts`

```ts
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { Student } from './schemas/student.schema.js';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(Student.name) private readonly studentModel: Model<Student>,
  ) {}

  async create(createStudentDto: CreateStudentDto) {
    const existing = await this.studentModel
      .findOne({ email: createStudentDto.email })
      .exec();
    if (existing) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    try {
      return await this.studentModel.create(createStudentDto);
    } catch (error) {
      // Filet de sécurité : index unique (création concurrente).
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('Cet email est déjà utilisé');
      }
      throw error;
    }
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Identifiant invalide');
    }
    const student = await this.studentModel.findById(id).exec();
    if (!student) {
      throw new NotFoundException('Étudiant introuvable');
    }
    return student;
  }
}
```

- Le service contient la logique ; le contrôleur ne fait que router.
- `.exec()` exécute la requête Mongoose.
- `ConflictException` → `409`, `BadRequestException` → `400`, `NotFoundException` → `404`.
- `Types.ObjectId.isValid(id)` évite le `CastError` → `500` sur un identifiant `abc`.

### 5.3 `src/students/students.controller.ts`

```ts
import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse,
  ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags,
} from '@nestjs/swagger';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { StudentsService } from './students.service.js';

@ApiTags('students')
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un étudiant' })
  @ApiCreatedResponse({ description: "L'étudiant créé" })
  @ApiBadRequestResponse({ description: 'Corps de requête invalide' })
  @ApiConflictResponse({ description: 'Email déjà utilisé' })
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulter un étudiant par son identifiant' })
  @ApiParam({
    name: 'id',
    description: "Identifiant MongoDB de l'étudiant",
    example: '665f1c2a9b1e4a0012345678',
  })
  @ApiOkResponse({ description: "L'étudiant trouvé" })
  @ApiBadRequestResponse({ description: 'Identifiant mal formé' })
  @ApiNotFoundResponse({ description: 'Étudiant introuvable' })
  findOne(@Param('id') id: string) {
    return this.studentsService.findOne(id);
  }
}
```

`@Body()` applique le `ValidationPipe` au DTO. `POST` renvoie `201` par défaut, `GET` renvoie `200`.

### 5.4 Enregistrer le module

Ajoute `import { StudentsModule } from './students/students.module.js';` et `StudentsModule` dans les `imports` de `AppModule` (vérifie que le générateur ne l'a pas déjà fait).

**Fini quand :** `npm run start:dev` compile sans erreur et le tag **students** apparaît dans Swagger.

---

## Étape 6 — Tester, nettoyer, pousser (≈ 20 min)

Lance `npm run start:dev` et utilise Swagger (`/api`), tag **students**. Coche au fur et à mesure :

**Créer et normaliser (2 tests)**

- [ ] `POST /students` valide avec email en majuscules → `201`, email en minuscules, `_id` présent.
- [ ] Même email avec une autre casse → `409` — `Cet email est déjà utilisé`.

**Refuser les entrées invalides (2 tests)**

- [ ] Sans `level`, email invalide (`pas-un-email`) ou `birthDate: "2004-13-45"` → `400`.
- [ ] Champ inconnu `"age": 20` → `400`.

**Consulter (3 tests)**

- [ ] `GET /students/{id}` → `200`.
- [ ] `GET /students/000000000000000000000000` → `404` — `Étudiant introuvable`.
- [ ] `GET /students/abc` → `400` — `Identifiant invalide`.

Vérifie dans Atlas (**Browse Collections**) que `plateforme_scolarite.students` contient ton document.

Ensuite :

```bash
npm run build
npm run lint
npm test
git status                 # .env ne doit pas apparaître
git add .
git commit -m "feat(students): ajouter le schéma, le DTO, le service et les routes"
git pull
git push
```

Si `npm test` échoue à cause des specs générées, supprime-les. Préviens Karim quand Students est prêt.

**Fini quand :** les 7 tests passent, build/lint/test sont verts et tout est poussé.

## Terminé ?

- [ ] Guides poussés, Selim et Karim collaborateurs, cluster Atlas et IP configurés.
- [ ] `.env.example` versionné, `.env` ignoré, aucun secret dans Git.
- [ ] L'application démarre et Swagger s'affiche sur `/api`.
- [ ] `POST /students` et `GET /students/:id` respectent tous les cas du contrat.
- [ ] `npm run build`, `npm run lint`, `npm test` passent ; commits poussés.

## Erreurs fréquentes

| Symptôme | Solution |
|---|---|
| `MongooseServerSelectionError` | Vérifier l'IP dans Atlas, l'URI et le mot de passe (encodage des caractères spéciaux). |
| `Configuration key "MONGODB_URI" does not exist` | `.env` absent ou mal placé ; créer `.env` à la racine. |
| `ERR_MODULE_NOT_FOUND` | Import relatif sans `.js`. |
| `/api` renvoie `404` | Vérifier `SwaggerModule.setup('api', app, document)` et l'absence de préfixe global. |
| Champ inconnu accepté | `ValidationPipe` non branché dans `main.ts`. |
| Doublon → `500` | Erreur `11000` non interceptée ou index `unique` absent. |
| `GET /students/abc` → `500` | `Types.ObjectId.isValid(id)` manquant. |
| `npm test` échoue | Specs générées non adaptées : les supprimer ou les réécrire. |

## Démo — ton passage (≈ 3 min)

**Déroulé :**

1. Montre `AppModule` et `main.ts` en deux phrases.
2. Ouvre `/api`.
3. `POST /students` → `201`, puis doublon → `409`, email invalide → `400`.
4. `GET /students/{id}` → `200`, identifiant inexistant → `404`.

**Questions probables :**

- *Pourquoi un DTO en plus du schéma Mongoose ?* Le DTO valide et transforme l'entrée (400 propre, champs inconnus refusés) ; le schéma définit les données stockées et l'unicité en base.
- *Pourquoi `forbidNonWhitelisted` ?* Pour refuser explicitement les champs non prévus au lieu de les ignorer.
- *Comment garantis-tu l'unicité de l'email ?* Minuscules + index unique + vérification explicite + interception de `11000` → `409`.
- *Pourquoi `findOne` vérifie l'identifiant ?* Pour distinguer format invalide (`400`) et étudiant absent (`404`) au lieu d'un `CastError` en `500`.
- *Différence `forRootAsync` / `forFeature` ?* Le premier ouvre la connexion MongoDB pour toute l'app ; le second enregistre un modèle pour un module.
