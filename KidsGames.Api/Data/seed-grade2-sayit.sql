-- Adds eight Grade 2 Say It levels using the sample vocabulary.
-- Run seed-demo.sql first so the sample words (IDs 1-42) and level 9009 exist.
-- Re-runnable: the reserved level IDs 9201-9208 are refreshed each time.
--   mysql -u root kidsgames < KidsGames.Api/Data/seed-grade2-sayit.sql

USE kidsgames;

START TRANSACTION;

-- Keep the existing Grade 2 sample level after the new Say It sequence.
UPDATE Levels SET `Order` = 9, GameType = 'SayIt' WHERE Id = 9009 AND GradeLevel = 2;

DELETE FROM LevelWords WHERE LevelId BETWEEN 9201 AND 9208;

INSERT INTO Levels (Id, `Order`, GradeLevel, Title, CategoryId, GameType, WordCount, PassScore) VALUES
  (9201, 1, 2, 'Animals: Say It',   NULL, 'SayIt', 5, 4),
  (9202, 2, 2, 'Fruit: Say It',     NULL, 'SayIt', 5, 4),
  (9203, 3, 2, 'Colors: Say It',    NULL, 'SayIt', 5, 4),
  (9204, 4, 2, 'Numbers: Say It',   NULL, 'SayIt', 5, 4),
  (9205, 5, 2, 'Family: Say It',    NULL, 'SayIt', 5, 4),
  (9206, 6, 2, 'School: Say It',    NULL, 'SayIt', 5, 4),
  (9207, 7, 2, 'Clothes: Say It',   NULL, 'SayIt', 5, 4),
  (9208, 8, 2, 'Nature: Say It',    NULL, 'SayIt', 5, 4)
ON DUPLICATE KEY UPDATE
  `Order` = VALUES(`Order`), GradeLevel = VALUES(GradeLevel), Title = VALUES(Title),
  CategoryId = VALUES(CategoryId), GameType = VALUES(GameType),
  WordCount = VALUES(WordCount), PassScore = VALUES(PassScore);

INSERT INTO LevelWords (LevelId, WordId) VALUES
  (9201, 1), (9201, 2), (9201, 3), (9201, 4), (9201, 5),
  (9202, 7), (9202, 8), (9202, 9), (9202, 10), (9202, 11),
  (9203, 13), (9203, 14), (9203, 15), (9203, 16), (9203, 17),
  (9204, 18), (9204, 19), (9204, 20), (9204, 21), (9204, 22),
  (9205, 23), (9205, 24), (9205, 25), (9205, 26), (9205, 27),
  (9206, 28), (9206, 29), (9206, 30), (9206, 31), (9206, 32),
  (9207, 33), (9207, 34), (9207, 35), (9207, 36), (9207, 37),
  (9208, 38), (9208, 39), (9208, 40), (9208, 41), (9208, 42);

COMMIT;
