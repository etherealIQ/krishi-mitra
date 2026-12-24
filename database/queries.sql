-- =====================================================
-- Krishi Mitra: 24 SQL queries
-- Run schema.sql and data.sql first, then run these one by one.
-- =====================================================

USE krishimitra;


-- ---------- Basic queries ----------

-- 1. Show the name and duration of all crops
SELECT crop_name_en, duration_days
FROM crop;

-- 2. Show crops from the longest duration to the shortest
SELECT crop_name_en, duration_days
FROM crop
ORDER BY duration_days DESC;

-- 3. Show crops that take more than 120 days
SELECT crop_name_en, duration_days
FROM crop
WHERE duration_days > 120;

-- 4. Show pests and diseases that have the word "Blight" in the name
SELECT problem_name_en, problem_type
FROM pest_disease
WHERE problem_name_en LIKE '%Blight%';

-- 5. Show crops that take between 100 and 120 days
SELECT crop_name_en, duration_days
FROM crop
WHERE duration_days BETWEEN 100 AND 120;

-- 6. Show only Maize and Onion
SELECT crop_name_en, crop_name_kn
FROM crop
WHERE crop_name_en IN ('Maize', 'Onion');

-- 7. Find the average, longest and shortest crop duration
SELECT AVG(duration_days) AS average_days,
       MAX(duration_days) AS longest_days,
       MIN(duration_days) AS shortest_days
FROM crop;


-- ---------- GROUP BY and JOIN ----------

-- 8. Count how many crops are in each season
SELECT s.season_name_en, COUNT(c.crop_id) AS total_crops
FROM season s
JOIN crop c ON s.season_id = c.season_id
GROUP BY s.season_name_en;

-- 9. Show only the seasons that have more than one crop
SELECT s.season_name_en, COUNT(c.crop_id) AS total_crops
FROM season s
JOIN crop c ON s.season_id = c.season_id
GROUP BY s.season_name_en
HAVING COUNT(c.crop_id) > 1;

-- 10. Show each crop with its season name
SELECT c.crop_name_en, s.season_name_en
FROM crop c
JOIN season s ON c.season_id = s.season_id;

-- 11. Show all pests and diseases of Tomato (three tables joined)
SELECT p.problem_name_en, p.problem_type
FROM crop c
JOIN crop_pest_disease cp ON c.crop_id = cp.crop_id
JOIN pest_disease p ON cp.problem_id = p.problem_id
WHERE c.crop_name_en = 'Tomato';

-- 12. Count the pests and diseases of each crop, highest first
SELECT c.crop_name_en, COUNT(cp.problem_id) AS total_problems
FROM crop c
JOIN crop_pest_disease cp ON c.crop_id = cp.crop_id
GROUP BY c.crop_name_en
ORDER BY total_problems DESC;


-- ---------- Nested queries (subqueries) ----------

-- 13. Show the crops that are affected by Thrips
SELECT crop_name_en
FROM crop
WHERE crop_id IN (SELECT cp.crop_id
                  FROM crop_pest_disease cp
                  WHERE cp.problem_id IN (SELECT problem_id
                                          FROM pest_disease
                                          WHERE problem_name_en = 'Thrips'));

-- 14. ANY: crops that take longer than at least one Rabi crop
SELECT crop_name_en, duration_days
FROM crop
WHERE duration_days > ANY (SELECT duration_days
                           FROM crop
                           WHERE season_id = (SELECT season_id
                                              FROM season
                                              WHERE season_name_en = 'Rabi'));

-- 15. ALL: crops that take less time than both Cotton and Chilli
SELECT crop_name_en, duration_days
FROM crop
WHERE duration_days < ALL (SELECT duration_days
                           FROM crop
                           WHERE crop_name_en IN ('Cotton', 'Chilli'));


-- ---------- Schemes and documents ----------

-- 16. Show schemes started after 2015, newest first
SELECT scheme_name_en, launch_year
FROM scheme
WHERE launch_year > 2015
ORDER BY launch_year DESC;

-- 17. Show the documents needed for PM-KISAN
SELECT d.document_name_en
FROM scheme s
JOIN scheme_document sd ON s.scheme_id = sd.scheme_id
JOIN document d ON sd.document_id = d.document_id
WHERE s.scheme_name_en LIKE 'PM-KISAN%';

-- 18. Show the schemes that need a Bank Passbook (nested query)
SELECT scheme_name_en
FROM scheme
WHERE scheme_id IN (SELECT sd.scheme_id
                    FROM scheme_document sd
                    WHERE sd.document_id = (SELECT document_id
                                            FROM document
                                            WHERE document_name_en = 'Bank Passbook'));


-- ---------- View ----------

-- 19. Create a view that shows each crop with its season and number of pests and diseases
CREATE OR REPLACE VIEW crop_summary AS
SELECT c.crop_name_en, s.season_name_en, c.duration_days,
       COUNT(cp.problem_id) AS total_problems
FROM crop c
JOIN season s ON c.season_id = s.season_id
JOIN crop_pest_disease cp ON c.crop_id = cp.crop_id
GROUP BY c.crop_name_en, s.season_name_en, c.duration_days;

-- 20. Use the view: Kharif crops with more than 4 pests and diseases
SELECT crop_name_en, total_problems
FROM crop_summary
WHERE season_name_en = 'Kharif' AND total_problems > 4;


-- ---------- Users and Roles ----------

-- 21. Show each user with the name of their role
SELECT u.username, u.full_name, r.role_name
FROM users u
JOIN role r ON u.role_id = r.role_id;

-- 22. Count how many crops each user has added
SELECT u.full_name, COUNT(c.crop_id) AS crops_added
FROM users u
JOIN crop c ON u.user_id = c.added_by
GROUP BY u.full_name;

-- 23. Show the schemes added by the Admin (nested query)
SELECT scheme_name_en, added_on
FROM scheme
WHERE added_by IN (SELECT u.user_id
                   FROM users u
                   JOIN role r ON u.role_id = r.role_id
                   WHERE r.role_name = 'Admin');

-- 24. Show the users who have not added any crop (nested query)
SELECT full_name
FROM users
WHERE user_id NOT IN (SELECT added_by FROM crop);
