-- Demo path for KidsGames.
-- Run this after the EF migration, against the kidsgames database:
--   mysql -u root kidsgames < KidsGames.Api/Data/seed-demo.sql
--
-- Safe to run again. It adds sample paths for Grades 1, 2 and 3 only. Parents
-- create accounts in the app and add their own children.

USE kidsgames;

INSERT INTO Categories (Id, Name) VALUES
  (1, 'Animals'),
  (2, 'Fruits'),
  (3, 'Colors'),
  (4, 'Numbers'),
  (5, 'Family'),
  (6, 'School'),
  (7, 'Clothes'),
  (8, 'Nature')
ON DUPLICATE KEY UPDATE Name = VALUES(Name);

INSERT INTO Words (Id, CategoryId, ImageUrl, TextFr, TextEn, Difficulty) VALUES
  (1,  1, '/img/cat.png',        'chat',    'cat',        1),
  (2,  1, '/img/dog.png',        'chien',   'dog',        1),
  (3,  1, '/img/bird.png',       'oiseau',  'bird',       1),
  (4,  1, '/img/fish.png',       'poisson', 'fish',       1),
  (5,  1, '/img/rabbit.png',     'lapin',   'rabbit',     1),
  (6,  1, '/img/horse.png',      'cheval',  'horse',      2),
  (7,  2, '/img/apple.png',      'pomme',   'apple',      1),
  (8,  2, '/img/banana.png',     'banane',  'banana',     1),
  (9,  2, '/img/orange.png',     'orange',  'orange',     1),
  (10, 2, '/img/strawberry.png', 'fraise',  'strawberry', 1),
  (11, 2, '/img/grapes.png',     'raisin',  'grapes',     1),
  (12, 2, '/img/lemon.png',      'citron',  'lemon',      2),
  (13, 3, '/img/red.png',        'rouge',   'red',        1),
  (14, 3, '/img/blue.png',       'bleu',    'blue',       1),
  (15, 3, '/img/green.png',      'vert',    'green',      1),
  (16, 3, '/img/yellow.png',     'jaune',   'yellow',     1),
  (17, 3, '/img/black.png',      'noir',    'black',      1),
  (18, 4, '/img/one.png',        'un',      'one',        1),
  (19, 4, '/img/two.png',        'deux',    'two',        1),
  (20, 4, '/img/three.png',      'trois',   'three',      1),
  (21, 4, '/img/four.png',       'quatre',  'four',       1),
  (22, 4, '/img/five.png',       'cinq',    'five',       1),
  (23, 5, '/img/mother.png',     'mère',    'mother',     1),
  (24, 5, '/img/father.png',     'père',    'father',     1),
  (25, 5, '/img/sister.png',     'sœur',    'sister',     1),
  (26, 5, '/img/brother.png',    'frère',   'brother',    1),
  (27, 5, '/img/baby.png',       'bébé',    'baby',       1),
  (28, 6, '/img/book.png',       'livre',   'book',       1),
  (29, 6, '/img/pencil.png',     'crayon',  'pencil',     1),
  (30, 6, '/img/bag.png',        'sac',     'bag',        1),
  (31, 6, '/img/pen.png',        'stylo',   'pen',        1),
  (32, 6, '/img/ruler.png',      'règle',   'ruler',      1),
  (33, 7, '/img/shirt.png',      'chemise', 'shirt',      1),
  (34, 7, '/img/dress.png',      'robe',    'dress',      1),
  (35, 7, '/img/shoes.png',      'chaussures', 'shoes',   1),
  (36, 7, '/img/hat.png',        'chapeau', 'hat',        1),
  (37, 7, '/img/socks.png',      'chaussettes', 'socks',  1),
  (38, 8, '/img/sun.png',        'soleil',  'sun',        1),
  (39, 8, '/img/rain.png',       'pluie',   'rain',       1),
  (40, 8, '/img/tree.png',       'arbre',   'tree',       1),
  (41, 8, '/img/flower.png',     'fleur',   'flower',     1),
  (42, 8, '/img/cloud.png',      'nuage',   'cloud',      1)
ON DUPLICATE KEY UPDATE
  CategoryId = VALUES(CategoryId),
  ImageUrl = VALUES(ImageUrl),
  TextFr = VALUES(TextFr),
  TextEn = VALUES(TextEn),
  Difficulty = VALUES(Difficulty);

-- Demo levels have dedicated IDs so this seed does not overwrite other levels.
DELETE FROM LevelWords WHERE LevelId BETWEEN 9001 AND 9010;

INSERT INTO Levels (Id, `Order`, GradeLevel, Title, CategoryId, GameType, WordCount, PassScore) VALUES
  (9001, 1, 1, 'Animals 1',        NULL, 'PictureToWord', 5, 4),
  (9002, 2, 1, 'Fruits 1',         NULL, 'SayIt',          5, 4),
  (9003, 3, 1, 'Colors',           NULL, 'Memory',         5, 4),
  (9004, 4, 1, 'Numbers',          NULL, 'PictureToWord',  5, 4),
  (9005, 5, 1, 'Family',           NULL, 'SayIt',          5, 4),
  (9006, 6, 1, 'School',           NULL, 'Memory',         5, 4),
  (9007, 7, 1, 'Clothes',          NULL, 'PictureToWord',  5, 4),
  (9008, 8, 1, 'Nature',           NULL, 'SayIt',          5, 4),
  (9009, 1, 2, 'Colors - Grade 2', NULL, 'Memory',         5, 4),
  (9010, 1, 3, 'Nature - Grade 3', NULL, 'SayIt',          5, 4)
ON DUPLICATE KEY UPDATE
  `Order` = VALUES(`Order`),
  GradeLevel = VALUES(GradeLevel),
  Title = VALUES(Title),
  GameType = VALUES(GameType),
  WordCount = VALUES(WordCount),
  PassScore = VALUES(PassScore);

INSERT INTO LevelWords (LevelId, WordId) VALUES
  (9001, 1), (9001, 2), (9001, 3), (9001, 4), (9001, 5),
  (9002, 7), (9002, 8), (9002, 9), (9002, 10), (9002, 11),
  (9003, 13), (9003, 14), (9003, 15), (9003, 16), (9003, 17),
  (9004, 18), (9004, 19), (9004, 20), (9004, 21), (9004, 22),
  (9005, 23), (9005, 24), (9005, 25), (9005, 26), (9005, 27),
  (9006, 28), (9006, 29), (9006, 30), (9006, 31), (9006, 32),
  (9007, 33), (9007, 34), (9007, 35), (9007, 36), (9007, 37),
  (9008, 38), (9008, 39), (9008, 40), (9008, 41), (9008, 42),
  (9009, 13), (9009, 14), (9009, 15), (9009, 16), (9009, 17),
  (9010, 38), (9010, 39), (9010, 40), (9010, 41), (9010, 42);

ALTER TABLE Categories AUTO_INCREMENT = 9;
ALTER TABLE Words AUTO_INCREMENT = 43;
ALTER TABLE Levels AUTO_INCREMENT = 9011;
ALTER TABLE Children AUTO_INCREMENT = 2;
