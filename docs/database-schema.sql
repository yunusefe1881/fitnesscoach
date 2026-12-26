-- ============================================================================
-- FitCoach — target MySQL schema
-- Every table below maps 1:1 to a LocalStorage table used by the prototype
-- (see src/data/repositories.js). Field names are identical (camelCase kept
-- for a straight migration; rename to snake_case in the API layer if preferred).
-- ============================================================================

CREATE TABLE users (
  id          VARCHAR(40)  PRIMARY KEY,
  role        ENUM('trainer','student') NOT NULL,
  name        VARCHAR(120) NOT NULL,
  email       VARCHAR(190) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,          -- store a bcrypt/argon2 hash in production
  avatar      MEDIUMTEXT   NULL,              -- move to object storage (S3 etc.) + URL
  title       VARCHAR(120) NULL,
  createdAt   DATETIME     NOT NULL,
  updatedAt   DATETIME     NOT NULL
);

CREATE TABLE students (
  id          VARCHAR(40)  PRIMARY KEY,
  userId      VARCHAR(40)  NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  trainerId   VARCHAR(40)  NOT NULL REFERENCES users(id),
  age         TINYINT UNSIGNED NULL,
  height      DECIMAL(5,1) NULL,
  gender      VARCHAR(10)  NULL,
  goal        VARCHAR(60)  NULL,
  phone       VARCHAR(40)  NULL,
  status      ENUM('active','paused','inactive') NOT NULL DEFAULT 'active',
  joinedAt    DATE         NOT NULL,
  startWeight DECIMAL(5,1) NULL,
  createdAt   DATETIME NOT NULL,
  updatedAt   DATETIME NOT NULL,
  INDEX (trainerId)
);

CREATE TABLE workout_programs (
  id          VARCHAR(40) PRIMARY KEY,
  studentId   VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  trainerId   VARCHAR(40) NOT NULL REFERENCES users(id),
  name        VARCHAR(120) NOT NULL,
  description TEXT NULL,
  isActive    BOOLEAN NOT NULL DEFAULT FALSE,
  startDate   DATE NULL,
  createdAt   DATETIME NOT NULL,
  updatedAt   DATETIME NOT NULL,
  INDEX (studentId, isActive)
);

CREATE TABLE workout_days (
  id          VARCHAR(40) PRIMARY KEY,
  programId   VARCHAR(40) NOT NULL REFERENCES workout_programs(id) ON DELETE CASCADE,
  weekday     TINYINT NOT NULL,               -- 0 = Monday … 6 = Sunday
  name        VARCHAR(80) NOT NULL,
  position    SMALLINT NOT NULL DEFAULT 0,
  createdAt   DATETIME NOT NULL,
  updatedAt   DATETIME NOT NULL,
  UNIQUE (programId, weekday)
);

CREATE TABLE exercises (
  id          VARCHAR(40) PRIMARY KEY,
  dayId       VARCHAR(40) NOT NULL REFERENCES workout_days(id) ON DELETE CASCADE,
  programId   VARCHAR(40) NOT NULL REFERENCES workout_programs(id) ON DELETE CASCADE,
  name        VARCHAR(120) NOT NULL,
  sets        SMALLINT NOT NULL,
  reps        VARCHAR(30) NOT NULL,           -- allows "8-10", "45 sec", "12 / leg"
  weight      DECIMAL(6,2) NOT NULL DEFAULT 0, -- 0 = bodyweight
  restSeconds SMALLINT NOT NULL DEFAULT 0,
  description TEXT NULL,
  position    SMALLINT NOT NULL DEFAULT 0,
  createdAt   DATETIME NOT NULL,
  updatedAt   DATETIME NOT NULL
);

-- One row per exercise ticked on a date; keeps a snapshot for workout history.
CREATE TABLE exercise_logs (
  id          VARCHAR(40) PRIMARY KEY,
  studentId   VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  exerciseId  VARCHAR(40) NULL REFERENCES exercises(id) ON DELETE SET NULL,
  dayId       VARCHAR(40) NULL REFERENCES workout_days(id) ON DELETE SET NULL,
  programId   VARCHAR(40) NULL REFERENCES workout_programs(id) ON DELETE SET NULL,
  date        DATE NOT NULL,
  name        VARCHAR(120) NOT NULL,
  sets        SMALLINT NOT NULL,
  reps        VARCHAR(30) NOT NULL,
  weight      DECIMAL(6,2) NOT NULL,
  completedAt DATETIME NOT NULL,
  createdAt   DATETIME NOT NULL,
  updatedAt   DATETIME NOT NULL,
  UNIQUE (studentId, exerciseId, date)
);

-- Created automatically when every exercise of a day is completed.
CREATE TABLE workout_sessions (
  id            VARCHAR(40) PRIMARY KEY,
  studentId     VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  programId     VARCHAR(40) NULL REFERENCES workout_programs(id) ON DELETE SET NULL,
  dayId         VARCHAR(40) NULL REFERENCES workout_days(id) ON DELETE SET NULL,
  dayName       VARCHAR(80) NOT NULL,
  date          DATE NOT NULL,
  exerciseCount SMALLINT NOT NULL,
  completedAt   DATETIME NOT NULL,
  createdAt     DATETIME NOT NULL,
  updatedAt     DATETIME NOT NULL,
  INDEX (studentId, date)
);

CREATE TABLE nutrition_plans (
  id             VARCHAR(40) PRIMARY KEY,
  studentId      VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  trainerId      VARCHAR(40) NOT NULL REFERENCES users(id),
  name           VARCHAR(120) NOT NULL,
  targetCalories INT NULL,
  notes          TEXT NULL,
  isActive       BOOLEAN NOT NULL DEFAULT FALSE,
  createdAt      DATETIME NOT NULL,
  updatedAt      DATETIME NOT NULL
);

CREATE TABLE meals (
  id        VARCHAR(40) PRIMARY KEY,
  planId    VARCHAR(40) NOT NULL REFERENCES nutrition_plans(id) ON DELETE CASCADE,
  category  ENUM('breakfast','snack','lunch','preWorkout','postWorkout','dinner') NOT NULL,
  time      VARCHAR(5) NULL,
  position  SMALLINT NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE meal_items (
  id        VARCHAR(40) PRIMARY KEY,
  mealId    VARCHAR(40) NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  food      VARCHAR(120) NOT NULL,
  quantity  VARCHAR(40) NOT NULL,
  calories  DECIMAL(7,1) NULL,
  protein   DECIMAL(6,1) NULL,
  carbs     DECIMAL(6,1) NULL,
  fat       DECIMAL(6,1) NULL,
  position  SMALLINT NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE meal_logs (
  id          VARCHAR(40) PRIMARY KEY,
  studentId   VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  mealId      VARCHAR(40) NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  planId      VARCHAR(40) NOT NULL REFERENCES nutrition_plans(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  completedAt DATETIME NOT NULL,
  createdAt   DATETIME NOT NULL,
  updatedAt   DATETIME NOT NULL,
  UNIQUE (studentId, mealId, date)
);

CREATE TABLE measurements (
  id        VARCHAR(40) PRIMARY KEY,
  studentId VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  date      DATE NOT NULL,
  weight    DECIMAL(5,1) NOT NULL,
  waist     DECIMAL(5,1) NULL,
  chest     DECIMAL(5,1) NULL,
  arm       DECIMAL(5,1) NULL,
  leg       DECIMAL(5,1) NULL,
  hip       DECIMAL(5,1) NULL,
  note      TEXT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  INDEX (studentId, date)
);

CREATE TABLE trainer_notes (
  id        VARCHAR(40) PRIMARY KEY,
  trainerId VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  studentId VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  content   TEXT NOT NULL,
  pinned    BOOLEAN NOT NULL DEFAULT FALSE,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE messages (
  id         VARCHAR(40) PRIMARY KEY,
  senderId   VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiverId VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  readAt     DATETIME NULL,
  createdAt  DATETIME NOT NULL,
  updatedAt  DATETIME NOT NULL,
  INDEX (receiverId, readAt)
);

CREATE TABLE activities (
  id        VARCHAR(40) PRIMARY KEY,
  trainerId VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  studentId VARCHAR(40) NULL REFERENCES students(id) ON DELETE CASCADE,
  type      VARCHAR(40) NOT NULL,
  text      VARCHAR(255) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  INDEX (trainerId, createdAt)
);

-- What the student really did. `sets` is an array with one entry per set:
-- {"weight": 15, "reps": 12}, or null while the set is still open.
CREATE TABLE set_logs (
  id         VARCHAR(40) PRIMARY KEY,
  studentId  VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  exerciseId VARCHAR(40) NULL,
  dayId      VARCHAR(40) NULL,
  programId  VARCHAR(40) NULL,
  date       DATE NOT NULL,
  name       VARCHAR(120) NOT NULL,
  unit       VARCHAR(40) NOT NULL,
  sets       JSON NOT NULL,
  createdAt  DATETIME NOT NULL,
  updatedAt  DATETIME NOT NULL,
  UNIQUE (studentId, exerciseId, date)
);

CREATE TABLE workout_feedback (
  id        VARCHAR(40) PRIMARY KEY,
  studentId VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  dayId     VARCHAR(40) NULL,
  dayName   VARCHAR(120) NOT NULL,
  date      DATE NOT NULL,
  effort    TINYINT NOT NULL,
  note      TEXT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  UNIQUE (studentId, dayId, date)
);

CREATE TABLE program_templates (
  id          VARCHAR(40) PRIMARY KEY,
  trainerId   VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(120) NOT NULL,
  description TEXT NULL,
  days        JSON NOT NULL,
  createdAt   DATETIME NOT NULL,
  updatedAt   DATETIME NOT NULL
);

CREATE TABLE checkins (
  id        VARCHAR(40) PRIMARY KEY,
  studentId VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  weekStart DATE NOT NULL,
  sleep     TINYINT NOT NULL,
  energy    TINYINT NOT NULL,
  stress    TINYINT NOT NULL,
  soreness  TINYINT NOT NULL,
  note      TEXT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  UNIQUE (studentId, weekStart)
);

CREATE TABLE habits (
  id        VARCHAR(40) PRIMARY KEY,
  studentId VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  label     VARCHAR(40) NOT NULL,
  unit      VARCHAR(12) NOT NULL,
  target    DECIMAL(9,2) NOT NULL,
  step      DECIMAL(9,2) NOT NULL,
  isActive  BOOLEAN NOT NULL DEFAULT TRUE,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE habit_logs (
  id        VARCHAR(40) PRIMARY KEY,
  habitId   VARCHAR(40) NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  studentId VARCHAR(40) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  date      DATE NOT NULL,
  value     DECIMAL(9,2) NOT NULL,
  target    DECIMAL(9,2) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  UNIQUE (habitId, date)
);
