-- =====================================================
-- Krishi Mitra sample data
-- Run schema.sql first, then this file
-- Crop and scheme details are general guidance, not legal advice.
-- =====================================================

USE krishimitra;
SET NAMES utf8mb4;

-- ROLE
INSERT INTO role (role_name, description) VALUES
('Admin',   'Can add, edit and delete crops, pests and diseases, schemes and documents'),
('Manager', 'Can view all data and see who added it, but cannot change anything');


-- USERS (demo logins: admin / admin123 and manager / manager123)
-- The password is stored as salt:hash, never as plain text.
INSERT INTO users (username, password_hash, full_name, role_id) VALUES
('admin',   '1b442369783d89e6e0903ea787b4ec18:3516e0d7ae113afdeca95ac7b5770b2bdb7d755eae6c52d2e8d706551505f479', 'Website Admin',   1),
('manager', '9f5136f9beb44abafbbfcc755efa9630:e7c0657de39586e876d7f1d5d39b3d59f81debcb520c716d13c0be93fdf159ad', 'Website Manager', 2);



-- SEASON
INSERT INTO season (season_name_en, season_name_kn, months_en, months_kn) VALUES
('Kharif',     'ಖಾರಿಫ್ (ಮುಂಗಾರು)',  'June to October',                      'ಜೂನ್ ನಿಂದ ಅಕ್ಟೋಬರ್ ವರೆಗೆ'),
('Rabi',       'ರಬಿ (ಹಿಂಗಾರು)',    'October to March',                     'ಅಕ್ಟೋಬರ್ ನಿಂದ ಮಾರ್ಚ್ ವರೆಗೆ'),
('Year-round', 'ವರ್ಷಪೂರ್ತಿ',        'Throughout the year with irrigation',  'ನೀರಾವರಿ ಇದ್ದರೆ ವರ್ಷಪೂರ್ತಿ');


-- CROP
INSERT INTO crop (crop_name_en, crop_name_kn, season_id, duration_days,
                  soil_en, soil_kn, sowing_en, sowing_kn,
                  irrigation_en, irrigation_kn, fertilizer_en, fertilizer_kn, added_by) VALUES

('Maize', 'ಮೆಕ್ಕೆಜೋಳ', 1, 110,
 'Well-drained red or black soil with good organic matter. Avoid fields where water stands.',
 'ನೀರು ಚೆನ್ನಾಗಿ ಹರಿದು ಹೋಗುವ, ಸಾವಯವ ಅಂಶ ಇರುವ ಕೆಂಪು ಅಥವಾ ಕಪ್ಪು ಮಣ್ಣು ಸೂಕ್ತ. ನೀರು ನಿಲ್ಲುವ ಹೊಲ ಬೇಡ.',
 'Sow in June-July after the first good rains. Keep rows about 60 cm apart and plants about 20 cm apart.',
 'ಮೊದಲ ಉತ್ತಮ ಮಳೆಯ ನಂತರ ಜೂನ್-ಜುಲೈನಲ್ಲಿ ಬಿತ್ತನೆ ಮಾಡಿ. ಸಾಲುಗಳ ನಡುವೆ ಸುಮಾರು 60 ಸೆಂ.ಮೀ ಮತ್ತು ಗಿಡಗಳ ನಡುವೆ ಸುಮಾರು 20 ಸೆಂ.ಮೀ ಅಂತರ ಇರಲಿ.',
 'Rain usually meets the need. If rain fails, give water at flowering and grain filling.',
 'ಸಾಮಾನ್ಯವಾಗಿ ಮಳೆ ನೀರೇ ಸಾಕು. ಮಳೆ ಕೈಕೊಟ್ಟರೆ ಹೂ ಬಿಡುವ ಮತ್ತು ಕಾಳು ತುಂಬುವ ಹಂತದಲ್ಲಿ ನೀರು ಹಾಯಿಸಿ.',
 'Mix well-rotted farmyard manure before sowing. Give nitrogen in two or three parts. Use other fertilizers as per your Soil Health Card.',
 'ಬಿತ್ತನೆಗೆ ಮೊದಲು ಚೆನ್ನಾಗಿ ಕೊಳೆತ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ. ಸಾರಜನಕ ಗೊಬ್ಬರವನ್ನು ಎರಡು-ಮೂರು ಕಂತುಗಳಲ್ಲಿ ಕೊಡಿ. ಉಳಿದ ಗೊಬ್ಬರಗಳನ್ನು ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಪ್ರಕಾರ ಬಳಸಿ.', 1),

('Cotton', 'ಹತ್ತಿ', 1, 165,
 'Deep, well-drained black cotton soil is best. Avoid fields where water stands.',
 'ಆಳವಾದ, ನೀರು ಚೆನ್ನಾಗಿ ಹರಿಯುವ ಕಪ್ಪು ಮಣ್ಣು ಉತ್ತಮ. ನೀರು ನಿಲ್ಲುವ ಹೊಲ ಬೇಡ.',
 'Sow in June-July with the monsoon rains. Leave enough space between plants for air and sunlight.',
 'ಮುಂಗಾರು ಮಳೆಯೊಂದಿಗೆ ಜೂನ್-ಜುಲೈನಲ್ಲಿ ಬಿತ್ತನೆ ಮಾಡಿ. ಗಾಳಿ ಮತ್ತು ಬೆಳಕು ಸಿಗುವಂತೆ ಗಿಡಗಳ ನಡುವೆ ಸಾಕಷ್ಟು ಅಂತರ ಇರಲಿ.',
 'Mostly rainfed. In dry spells, give water at flowering and boll formation.',
 'ಹೆಚ್ಚಾಗಿ ಮಳೆ ಆಶ್ರಿತ. ಮಳೆ ಇಲ್ಲದಿದ್ದರೆ ಹೂ ಬಿಡುವ ಮತ್ತು ಕಾಯಿ ಕಟ್ಟುವ ಸಮಯದಲ್ಲಿ ನೀರು ಕೊಡಿ.',
 'Add farmyard manure while preparing the land. Give other fertilizers in parts, as per your soil test.',
 'ಹೊಲ ಸಿದ್ಧಪಡಿಸುವಾಗ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ. ಉಳಿದ ಗೊಬ್ಬರಗಳನ್ನು ಮಣ್ಣು ಪರೀಕ್ಷೆಯ ಪ್ರಕಾರ ಕಂತುಗಳಲ್ಲಿ ಕೊಡಿ.', 1),

('Chilli', 'ಮೆಣಸಿನಕಾಯಿ', 1, 160,
 'Well-drained red or black soil with good organic matter.',
 'ಸಾವಯವ ಅಂಶ ಇರುವ, ನೀರು ಚೆನ್ನಾಗಿ ಹರಿಯುವ ಕೆಂಪು ಅಥವಾ ಕಪ್ಪು ಮಣ್ಣು.',
 'Grow seedlings in a nursery first. Transplant them when they are about 5 to 6 weeks old, at the start of the monsoon.',
 'ಮೊದಲು ನರ್ಸರಿಯಲ್ಲಿ ಸಸಿ ಬೆಳೆಸಿ. ಸುಮಾರು 5-6 ವಾರದ ಸಸಿಗಳನ್ನು ಮುಂಗಾರಿನ ಆರಂಭದಲ್ಲಿ ನಾಟಿ ಮಾಡಿ.',
 'Give light water at regular gaps. Do not let water stand. Dry spells at flowering reduce the yield.',
 'ನಿಯಮಿತ ಅಂತರದಲ್ಲಿ ಹಗುರವಾಗಿ ನೀರು ಕೊಡಿ. ನೀರು ನಿಲ್ಲಲು ಬಿಡಬೇಡಿ. ಹೂ ಬಿಡುವ ಸಮಯದಲ್ಲಿ ನೀರಿನ ಕೊರತೆಯಾದರೆ ಇಳುವರಿ ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
 'Mix farmyard manure into the soil before planting. Give other fertilizers in small parts, based on your soil test.',
 'ನಾಟಿಗೆ ಮೊದಲು ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರವನ್ನು ಮಣ್ಣಿಗೆ ಬೆರೆಸಿ. ಉಳಿದ ಗೊಬ್ಬರಗಳನ್ನು ಮಣ್ಣು ಪರೀಕ್ಷೆಯ ಆಧಾರದ ಮೇಲೆ ಸಣ್ಣ ಕಂತುಗಳಲ್ಲಿ ಕೊಡಿ.', 1),

('Groundnut', 'ಶೇಂಗಾ (ಕಡಲೆಕಾಯಿ)', 1, 110,
 'Light sandy loam or red loamy soil that drains well. Heavy clay soil is not suitable.',
 'ನೀರು ಚೆನ್ನಾಗಿ ಹರಿಯುವ ಹಗುರ ಮರಳು ಮಿಶ್ರಿತ ಅಥವಾ ಕೆಂಪು ಗೋಡು ಮಣ್ಣು. ಭಾರವಾದ ಜೇಡಿ ಮಣ್ಣು ಸೂಕ್ತವಲ್ಲ.',
 'Sow in June-July after good rain. Use healthy seeds and treat them before sowing.',
 'ಉತ್ತಮ ಮಳೆಯ ನಂತರ ಜೂನ್-ಜುಲೈನಲ್ಲಿ ಬಿತ್ತನೆ ಮಾಡಿ. ಆರೋಗ್ಯಕರ ಬೀಜ ಬಳಸಿ ಮತ್ತು ಬಿತ್ತನೆಗೆ ಮೊದಲು ಬೀಜೋಪಚಾರ ಮಾಡಿ.',
 'Mostly rainfed. If rain fails, give water at flowering and pod filling.',
 'ಹೆಚ್ಚಾಗಿ ಮಳೆ ಆಶ್ರಿತ. ಮಳೆ ಕೈಕೊಟ್ಟರೆ ಹೂ ಬಿಡುವ ಮತ್ತು ಕಾಯಿ ತುಂಬುವ ಹಂತದಲ್ಲಿ ನೀರು ಕೊಡಿ.',
 'Add farmyard manure before sowing. Gypsum around flowering helps the pods fill well. Use other fertilizers as per soil test.',
 'ಬಿತ್ತನೆಗೆ ಮೊದಲು ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ. ಹೂ ಬಿಡುವ ಸಮಯದಲ್ಲಿ ಜಿಪ್ಸಂ ಹಾಕಿದರೆ ಕಾಯಿಗಳು ಚೆನ್ನಾಗಿ ತುಂಬುತ್ತವೆ. ಉಳಿದ ಗೊಬ್ಬರಗಳನ್ನು ಮಣ್ಣು ಪರೀಕ್ಷೆಯ ಪ್ರಕಾರ ಬಳಸಿ.', 1),

('Onion', 'ಈರುಳ್ಳಿ', 2, 110,
 'Well-drained loamy soil rich in organic matter. Avoid heavy soil where water stands.',
 'ಸಾವಯವ ಅಂಶ ಇರುವ, ನೀರು ಚೆನ್ನಾಗಿ ಹರಿಯುವ ಗೋಡು ಮಣ್ಣು. ನೀರು ನಿಲ್ಲುವ ಭಾರವಾದ ಮಣ್ಣು ಬೇಡ.',
 'Grow seedlings in a nursery. Transplant seedlings that are 6 to 8 weeks old in October-November.',
 'ನರ್ಸರಿಯಲ್ಲಿ ಸಸಿ ಬೆಳೆಸಿ. 6-8 ವಾರದ ಸಸಿಗಳನ್ನು ಅಕ್ಟೋಬರ್-ನವೆಂಬರ್ ನಲ್ಲಿ ನಾಟಿ ಮಾಡಿ.',
 'Give light water often. Stop watering 10 to 15 days before harvest so the bulbs mature well.',
 'ಆಗಾಗ ಹಗುರವಾಗಿ ನೀರು ಕೊಡಿ. ಈರುಳ್ಳಿ ಚೆನ್ನಾಗಿ ಬಲಿಯಲು ಕೊಯ್ಲಿಗೆ 10-15 ದಿನ ಮೊದಲು ನೀರು ನಿಲ್ಲಿಸಿ.',
 'Use well-rotted manure. Avoid too much nitrogen late in the crop because it delays bulb maturity. Follow your soil test.',
 'ಚೆನ್ನಾಗಿ ಕೊಳೆತ ಗೊಬ್ಬರ ಬಳಸಿ. ಕೊನೆಯ ಹಂತದಲ್ಲಿ ಹೆಚ್ಚು ಸಾರಜನಕ ಕೊಡಬೇಡಿ, ಅದರಿಂದ ಗಡ್ಡೆ ಬಲಿಯುವುದು ತಡವಾಗುತ್ತದೆ. ಮಣ್ಣು ಪರೀಕ್ಷೆಯನ್ನು ಅನುಸರಿಸಿ.', 1),

('Tomato', 'ಟೊಮೇಟೊ', 3, 105,
 'Well-drained loamy soil. Avoid waterlogged fields.',
 'ನೀರು ಚೆನ್ನಾಗಿ ಹರಿಯುವ ಗೋಡು ಮಣ್ಣು. ನೀರು ನಿಲ್ಲುವ ಹೊಲ ಬೇಡ.',
 'Grow seedlings in a nursery and transplant them at about 4 weeks. Give sticks or ropes as support when plants grow tall.',
 'ನರ್ಸರಿಯಲ್ಲಿ ಸಸಿ ಬೆಳೆಸಿ, ಸುಮಾರು 4 ವಾರದ ನಂತರ ನಾಟಿ ಮಾಡಿ. ಗಿಡ ಎತ್ತರ ಬೆಳೆದಾಗ ಕೋಲು ಅಥವಾ ಹಗ್ಗದ ಆಸರೆ ಕೊಡಿ.',
 'Water regularly in small amounts. Uneven watering can crack the fruits.',
 'ನಿಯಮಿತವಾಗಿ ಕಡಿಮೆ ಪ್ರಮಾಣದಲ್ಲಿ ನೀರು ಕೊಡಿ. ಅಸಮ ನೀರಿನಿಂದ ಹಣ್ಣು ಬಿರುಕು ಬಿಡಬಹುದು.',
 'Mix farmyard manure into the soil before planting. Give other fertilizers in parts, as per your soil test.',
 'ನಾಟಿಗೆ ಮೊದಲು ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರವನ್ನು ಮಣ್ಣಿಗೆ ಬೆರೆಸಿ. ಉಳಿದ ಗೊಬ್ಬರಗಳನ್ನು ಮಣ್ಣು ಪರೀಕ್ಷೆಯ ಪ್ರಕಾರ ಕಂತುಗಳಲ್ಲಿ ಕೊಡಿ.', 1);


-- PEST_DISEASE
INSERT INTO pest_disease (problem_name_en, problem_name_kn, problem_type,
                          symptoms_en, symptoms_kn, control_en, control_kn) VALUES

('Fall Armyworm', 'ಸೈನಿಕ ಹುಳು (ಫಾಲ್ ಆರ್ಮಿವರ್ಮ್)', 'Pest',
 'Ragged holes in young leaves and sawdust-like droppings inside the leaf whorl.',
 'ಎಳೆಯ ಎಲೆಗಳಲ್ಲಿ ಕೊರೆದ ರಂಧ್ರಗಳು ಮತ್ತು ಎಲೆಗಳ ಸುರುಳಿಯೊಳಗೆ ಮರದ ಪುಡಿಯಂತಹ ಹಿಕ್ಕೆ.',
 'Check the field every week from the early stage. Remove egg masses and caterpillars by hand when few. Spray only as advised by the agriculture department.',
 'ಆರಂಭದಿಂದಲೇ ವಾರಕ್ಕೊಮ್ಮೆ ಹೊಲ ಪರಿಶೀಲಿಸಿ. ಕಡಿಮೆ ಇದ್ದಾಗ ಮೊಟ್ಟೆಗುಚ್ಛ ಮತ್ತು ಹುಳುಗಳನ್ನು ಕೈಯಿಂದ ತೆಗೆದುಹಾಕಿ. ಕೃಷಿ ಇಲಾಖೆಯ ಸಲಹೆಯಂತೆ ಮಾತ್ರ ಔಷಧಿ ಸಿಂಪಡಿಸಿ.'),

('Leaf Blight', 'ಎಲೆ ಸುಡು ರೋಗ', 'Disease',
 'Long grey-brown spots on the leaves that join together and dry the leaf.',
 'ಎಲೆಗಳ ಮೇಲೆ ಉದ್ದವಾದ ಬೂದು-ಕಂದು ಬಣ್ಣದ ಚುಕ್ಕೆಗಳು ಒಂದಕ್ಕೊಂದು ಸೇರಿ ಎಲೆ ಒಣಗುತ್ತದೆ.',
 'Use disease-tolerant seed, remove badly infected leaves and rotate crops every season.',
 'ರೋಗ ತಡೆದುಕೊಳ್ಳುವ ಬೀಜ ಬಳಸಿ, ಹೆಚ್ಚು ರೋಗ ಬಂದ ಎಲೆಗಳನ್ನು ತೆಗೆಯಿರಿ ಮತ್ತು ಪ್ರತಿ ಹಂಗಾಮಿನಲ್ಲಿ ಬೆಳೆ ಪರ್ಯಾಯ ಮಾಡಿ.'),

('Thrips', 'ಥ್ರಿಪ್ಸ್ ನುಸಿ', 'Pest',
 'Tiny insects scrape the leaves. Leaves turn silvery and curl upward.',
 'ಸಣ್ಣ ಕೀಟಗಳು ಎಲೆಗಳನ್ನು ಕೆರೆದು ರಸ ಹೀರುತ್ತವೆ. ಎಲೆಗಳು ಬೆಳ್ಳಿಯಂತೆ ಬಿಳಿಯಾಗಿ ಮೇಲ್ಮುಖವಾಗಿ ಮುದುರುತ್ತವೆ.',
 'Keep the field free of weeds and avoid late sowing. Spray only as advised by the local agriculture officer.',
 'ಹೊಲದಲ್ಲಿ ಕಳೆ ಇಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ ಮತ್ತು ತಡವಾಗಿ ಬಿತ್ತನೆ ಮಾಡಬೇಡಿ. ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಯ ಸಲಹೆಯಂತೆ ಮಾತ್ರ ಔಷಧಿ ಸಿಂಪಡಿಸಿ.'),

('Whitefly', 'ಬಿಳಿ ನೊಣ', 'Pest',
 'Tiny white insects under the leaves. Leaves turn yellow and curl, and a sticky liquid appears.',
 'ಎಲೆಗಳ ಕೆಳಗೆ ಸಣ್ಣ ಬಿಳಿ ಕೀಟಗಳು. ಎಲೆಗಳು ಹಳದಿಯಾಗಿ ಮುದುರುತ್ತವೆ ಮತ್ತು ಅಂಟು ದ್ರವ ಕಾಣಿಸುತ್ತದೆ.',
 'Place yellow sticky traps, remove weeds and spray neem-based products early.',
 'ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಇಡಿ, ಕಳೆ ತೆಗೆಯಿರಿ ಮತ್ತು ಆರಂಭದಲ್ಲೇ ಬೇವಿನ ಆಧಾರಿತ ಔಷಧಿ ಸಿಂಪಡಿಸಿ.'),

('Aphids', 'ಗಿಡಹೇನು', 'Pest',
 'Small soft insects sit on tender shoots and suck the sap. Leaves curl and become sticky.',
 'ಸಣ್ಣ ಮೃದು ಕೀಟಗಳು ಎಳೆಯ ಚಿಗುರಿನ ಮೇಲೆ ಕುಳಿತು ರಸ ಹೀರುತ್ತವೆ. ಎಲೆಗಳು ಮುದುರಿ ಅಂಟಾಗುತ್ತವೆ.',
 'Spray neem-based products and protect friendly insects such as ladybird beetles.',
 'ಬೇವಿನ ಆಧಾರಿತ ಔಷಧಿ ಸಿಂಪಡಿಸಿ ಮತ್ತು ಲೇಡಿಬರ್ಡ್ ಜೀರುಂಡೆಯಂತಹ ಉಪಕಾರಿ ಕೀಟಗಳನ್ನು ಉಳಿಸಿ.'),

('Fruit and Pod Borer', 'ಕಾಯಿ ಕೊರಕ', 'Pest',
 'Caterpillars bore into fruits, pods or bolls and leave round holes.',
 'ಹುಳುಗಳು ಕಾಯಿಯ ಒಳಗೆ ಕೊರೆದು ದುಂಡಗಿನ ರಂಧ್ರ ಮಾಡುತ್ತವೆ.',
 'Use pheromone traps to watch the pest, collect and destroy damaged fruits, and avoid unnecessary spraying.',
 'ಕೀಟದ ಮೇಲೆ ನಿಗಾ ಇಡಲು ಫೆರೋಮೋನ್ ಬಲೆ ಬಳಸಿ, ಹಾನಿಗೊಳಗಾದ ಕಾಯಿಗಳನ್ನು ಆರಿಸಿ ನಾಶಮಾಡಿ ಮತ್ತು ಅನಗತ್ಯ ಸಿಂಪರಣೆ ಮಾಡಬೇಡಿ.'),

('Pink Bollworm', 'ಗುಲಾಬಿ ಕಾಯಿ ಹುಳು', 'Pest',
 'Worms feed inside the cotton bolls. Flowers look twisted and the cotton gets damaged.',
 'ಹುಳುಗಳು ಹತ್ತಿ ಕಾಯಿಯ ಒಳಗೆ ತಿನ್ನುತ್ತವೆ. ಹೂವುಗಳು ಸುರುಳಿಯಾಗಿ ಕಾಣುತ್ತವೆ ಮತ್ತು ಹತ್ತಿ ಹಾಳಾಗುತ್ತದೆ.',
 'Sow on time, use pheromone traps and destroy the crop residue after the last picking.',
 'ಸರಿಯಾದ ಸಮಯಕ್ಕೆ ಬಿತ್ತನೆ ಮಾಡಿ, ಫೆರೋಮೋನ್ ಬಲೆ ಬಳಸಿ ಮತ್ತು ಕೊನೆಯ ಬಿಡಿಸುವಿಕೆಯ ನಂತರ ಬೆಳೆ ಅವಶೇಷ ನಾಶಮಾಡಿ.'),

('Purple Blotch', 'ನೇರಳೆ ಚುಕ್ಕೆ ರೋಗ', 'Disease',
 'Small white spots with a purple centre on leaves and flower stalks.',
 'ಎಲೆ ಮತ್ತು ಹೂ ದಂಟಿನ ಮೇಲೆ ನೇರಳೆ ಮಧ್ಯಭಾಗದ ಸಣ್ಣ ಬಿಳಿ ಚುಕ್ಕೆಗಳು.',
 'Avoid overwatering and crowded planting, use healthy seedlings and follow the spray advice of the agriculture department.',
 'ಹೆಚ್ಚು ನೀರು ಮತ್ತು ಗುಂಪಾಗಿ ನಾಟಿ ಮಾಡುವುದನ್ನು ತಪ್ಪಿಸಿ, ಆರೋಗ್ಯಕರ ಸಸಿ ಬಳಸಿ ಮತ್ತು ಕೃಷಿ ಇಲಾಖೆಯ ಸಿಂಪರಣೆ ಸಲಹೆ ಅನುಸರಿಸಿ.'),

('Leaf Curl Virus', 'ಎಲೆ ಮುದುರು ವೈರಸ್', 'Disease',
 'Leaves curl upward, the plant stays small and gives few fruits.',
 'ಎಲೆಗಳು ಮೇಲ್ಮುಖವಾಗಿ ಮುದುರುತ್ತವೆ, ಗಿಡ ಕುಂಠಿತವಾಗಿ ಕಡಿಮೆ ಕಾಯಿ ಬಿಡುತ್ತದೆ.',
 'Control the sucking insects that spread it, remove infected plants early and plant healthy seedlings.',
 'ರೋಗ ಹರಡುವ ರಸ ಹೀರುವ ಕೀಟಗಳನ್ನು ನಿಯಂತ್ರಿಸಿ, ರೋಗಪೀಡಿತ ಗಿಡಗಳನ್ನು ಬೇಗನೆ ಕಿತ್ತು ಹಾಕಿ ಮತ್ತು ಆರೋಗ್ಯಕರ ಸಸಿ ನಾಟಿ ಮಾಡಿ.'),

('Anthracnose', 'ಆಂಥ್ರಾಕ್ನೋಸ್ (ಕಾಯಿ ಕೊಳೆ)', 'Disease',
 'Sunken dark spots on ripe fruits. The fruits dry up and lose quality.',
 'ಹಣ್ಣಾದ ಕಾಯಿಗಳ ಮೇಲೆ ಒಳಗೆ ಅದುಮಿದ ಕಪ್ಪು ಚುಕ್ಕೆಗಳು. ಕಾಯಿ ಒಣಗಿ ಗುಣಮಟ್ಟ ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
 'Use healthy seed, remove infected fruits and avoid injuring the fruits during picking.',
 'ಆರೋಗ್ಯಕರ ಬೀಜ ಬಳಸಿ, ರೋಗಪೀಡಿತ ಕಾಯಿಗಳನ್ನು ತೆಗೆಯಿರಿ ಮತ್ತು ಬಿಡಿಸುವಾಗ ಕಾಯಿಗೆ ಗಾಯವಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.'),

('Early Blight', 'ಮುಂಚಿನ ಅಂಗಮಾರಿ ರೋಗ', 'Disease',
 'Dark brown spots with rings on older leaves. The leaves dry and fall.',
 'ಹಳೆಯ ಎಲೆಗಳ ಮೇಲೆ ಉಂಗುರದಂತಹ ಗಾಢ ಕಂದು ಚುಕ್ಕೆಗಳು. ಎಲೆ ಒಣಗಿ ಉದುರುತ್ತದೆ.',
 'Remove infected lower leaves, avoid watering over the leaves and rotate crops.',
 'ರೋಗಪೀಡಿತ ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ತೆಗೆಯಿರಿ, ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಚಿಮ್ಮಿಸಬೇಡಿ ಮತ್ತು ಬೆಳೆ ಪರ್ಯಾಯ ಮಾಡಿ.'),

('Late Blight', 'ತಡವಾದ ಅಂಗಮಾರಿ ರೋಗ', 'Disease',
 'Dark, water-soaked patches on leaves and fruits in cool, wet weather.',
 'ತಂಪಾದ, ತೇವದ ವಾತಾವರಣದಲ್ಲಿ ಎಲೆ ಮತ್ತು ಹಣ್ಣುಗಳ ಮೇಲೆ ನೀರಿನಂತಹ ಕಪ್ಪು ಮಚ್ಚೆಗಳು.',
 'Avoid very wet field conditions, remove infected plants and spray as advised by the agriculture department.',
 'ಹೊಲದಲ್ಲಿ ಹೆಚ್ಚು ತೇವ ಇರದಂತೆ ನೋಡಿಕೊಳ್ಳಿ, ರೋಗಪೀಡಿತ ಗಿಡ ತೆಗೆಯಿರಿ ಮತ್ತು ಕೃಷಿ ಇಲಾಖೆಯ ಸಲಹೆಯಂತೆ ಸಿಂಪಡಿಸಿ.'),

('Tikka Leaf Spot', 'ಟಿಕ್ಕಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ', 'Disease',
 'Round dark brown spots with a yellow ring on the leaves. Leaves fall early.',
 'ಎಲೆಗಳ ಮೇಲೆ ಹಳದಿ ಉಂಗುರದ ದುಂಡಗಿನ ಗಾಢ ಕಂದು ಚುಕ್ಕೆಗಳು. ಎಲೆಗಳು ಬೇಗ ಉದುರುತ್ತವೆ.',
 'Use healthy seed, remove old crop residue and rotate crops. Spray only if the disease spreads.',
 'ಆರೋಗ್ಯಕರ ಬೀಜ ಬಳಸಿ, ಹಳೆಯ ಬೆಳೆ ಅವಶೇಷ ತೆಗೆಯಿರಿ ಮತ್ತು ಬೆಳೆ ಪರ್ಯಾಯ ಮಾಡಿ. ರೋಗ ಹರಡಿದರೆ ಮಾತ್ರ ಸಿಂಪಡಿಸಿ.'),

('Wilt', 'ಬಾಡು ರೋಗ', 'Disease',
 'Green plants suddenly wilt and dry, often in patches of the field.',
 'ಹಸಿರು ಗಿಡಗಳು ಇದ್ದಕ್ಕಿದ್ದಂತೆ ಬಾಡಿ ಒಣಗುತ್ತವೆ, ಹೆಚ್ಚಾಗಿ ಹೊಲದ ಕೆಲವು ಭಾಗಗಳಲ್ಲಿ.',
 'Avoid waterlogging, rotate with crops that do not get this disease and remove wilted plants.',
 'ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ, ಈ ರೋಗ ಬಾರದ ಬೆಳೆಗಳೊಂದಿಗೆ ಬೆಳೆ ಪರ್ಯಾಯ ಮಾಡಿ ಮತ್ತು ಬಾಡಿದ ಗಿಡಗಳನ್ನು ತೆಗೆಯಿರಿ.');


-- CROP_PEST_DISEASE (which problem affects which crop)
-- Crop ids: 1 Maize, 2 Cotton, 3 Chilli, 4 Groundnut, 5 Onion, 6 Tomato
INSERT INTO crop_pest_disease (crop_id, problem_id) VALUES
(1, 1), (1, 2),
(2, 3), (2, 4), (2, 5), (2, 6), (2, 7),
(3, 3), (3, 4), (3, 5), (3, 6), (3, 9), (3, 10), (3, 14),
(4, 3), (4, 5), (4, 6), (4, 13),
(5, 3), (5, 8),
(6, 4), (6, 6), (6, 9), (6, 11), (6, 12), (6, 14);


-- SCHEME
INSERT INTO scheme (scheme_name_en, scheme_name_kn, category_en, category_kn, launch_year,
                    purpose_en, purpose_kn, eligibility_en, eligibility_kn,
                    how_to_apply_en, how_to_apply_kn, where_to_apply_en, where_to_apply_kn,
                    official_link, added_by) VALUES

('PM-KISAN (Kisan Samman Nidhi)', 'ಪಿಎಂ-ಕಿಸಾನ್ (ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ)', 'Income Support', 'ಆದಾಯ ಬೆಂಬಲ', 2019,
 'Gives eligible farmer families ₹6,000 every year. The money comes in three instalments of ₹2,000, straight into your bank account.',
 'ಅರ್ಹ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 ನೀಡುತ್ತದೆ. ಹಣ ₹2,000 ದ ಮೂರು ಕಂತುಗಳಲ್ಲಿ ನೇರವಾಗಿ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಬರುತ್ತದೆ.',
 'Farmer families who own cultivable land. Income-tax payers, and government employees or pensioners with high income, are not eligible.',
 'ಕೃಷಿ ಯೋಗ್ಯ ಭೂಮಿ ಹೊಂದಿರುವ ರೈತ ಕುಟುಂಬಗಳು. ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿಸುವವರು ಹಾಗೂ ಹೆಚ್ಚಿನ ಆದಾಯದ ಸರ್ಕಾರಿ ನೌಕರರು ಅಥವಾ ಪಿಂಚಣಿದಾರರು ಅರ್ಹರಲ್ಲ.',
 'Go to pmkisan.gov.in and open Farmers Corner, or visit a Common Service Centre (CSC).|Choose New Farmer Registration and enter your Aadhaar number and mobile number.|Fill in your land and bank account details.|Complete e-KYC using the OTP sent to your mobile.|Later, check your payment status under Beneficiary Status.',
 'pmkisan.gov.in ತೆರೆದು ಫಾರ್ಮರ್ಸ್ ಕಾರ್ನರ್ ಗೆ ಹೋಗಿ, ಅಥವಾ ಹತ್ತಿರದ ಕಾಮನ್ ಸರ್ವಿಸ್ ಸೆಂಟರ್ (CSC) ಗೆ ಭೇಟಿ ನೀಡಿ.|ಹೊಸ ರೈತ ನೋಂದಣಿ ಆಯ್ಕೆ ಮಾಡಿ, ಆಧಾರ್ ಸಂಖ್ಯೆ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.|ನಿಮ್ಮ ಜಮೀನು ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರಗಳನ್ನು ತುಂಬಿ.|ಮೊಬೈಲ್ ಗೆ ಬರುವ OTP ಬಳಸಿ ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ.|ನಂತರ ಫಲಾನುಭವಿ ಸ್ಥಿತಿ ವಿಭಾಗದಲ್ಲಿ ನಿಮ್ಮ ಹಣ ಪಾವತಿ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ.',
 'Online at pmkisan.gov.in, or at your nearest CSC or Raitha Samparka Kendra.',
 'pmkisan.gov.in ನಲ್ಲಿ ಆನ್ಲೈನ್ ನಲ್ಲಿ, ಅಥವಾ ಹತ್ತಿರದ CSC ಅಥವಾ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ.',
 'https://pmkisan.gov.in/', 1),

('PM Fasal Bima Yojana (Crop Insurance)', 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ (ಬೆಳೆ ವಿಮೆ)', 'Crop Insurance', 'ಬೆಳೆ ವಿಮೆ', 2016,
 'Insures your crop against loss from drought, flood, hailstorm, pests and diseases. You pay a small share of the premium and the government pays the rest.',
 'ಬರ, ಪ್ರವಾಹ, ಆಲಿಕಲ್ಲು ಮಳೆ, ಕೀಟ ಮತ್ತು ರೋಗಗಳಿಂದ ಆಗುವ ಬೆಳೆ ನಷ್ಟಕ್ಕೆ ವಿಮೆ ನೀಡುತ್ತದೆ. ನೀವು ಪ್ರೀಮಿಯಂನ ಸಣ್ಣ ಭಾಗ ಮಾತ್ರ ಪಾವತಿಸುತ್ತೀರಿ, ಉಳಿದದ್ದನ್ನು ಸರ್ಕಾರ ಭರಿಸುತ್ತದೆ.',
 'Farmers growing crops that are notified for insurance in their area, including tenant farmers and sharecroppers. Your share is 2% for kharif food and oilseed crops, 1.5% for rabi crops and 5% for commercial and horticultural crops.',
 'ತಮ್ಮ ಪ್ರದೇಶದಲ್ಲಿ ವಿಮೆಗೆ ಅಧಿಸೂಚಿತವಾದ ಬೆಳೆ ಬೆಳೆಯುವ ರೈತರು, ಹಿಡುವಳಿದಾರ ರೈತರು ಮತ್ತು ಪಾಲುದಾರ ರೈತರು ಸೇರಿ. ನಿಮ್ಮ ಪಾಲು ಖಾರಿಫ್ ಆಹಾರ ಮತ್ತು ಎಣ್ಣೆಕಾಳು ಬೆಳೆಗಳಿಗೆ 2%, ರಬಿ ಬೆಳೆಗಳಿಗೆ 1.5% ಮತ್ತು ವಾಣಿಜ್ಯ ಹಾಗೂ ತೋಟಗಾರಿಕೆ ಬೆಳೆಗಳಿಗೆ 5%.',
 'Decide which crop and season you want to insure, and note the last date to enrol.|Visit pmfby.gov.in (Farmer Corner), a CSC, your bank, or the agriculture office.|Give your Aadhaar, bank account, land record and crop sowing details.|Pay your small share of the premium and keep the receipt.|If the crop is damaged, report it within 72 hours through the Crop Insurance app or helpline 14447.',
 'ಯಾವ ಬೆಳೆ ಮತ್ತು ಹಂಗಾಮಿಗೆ ವಿಮೆ ಮಾಡಬೇಕೆಂದು ನಿರ್ಧರಿಸಿ ಮತ್ತು ನೋಂದಣಿಯ ಕೊನೆಯ ದಿನಾಂಕ ಗಮನಿಸಿ.|pmfby.gov.in (ಫಾರ್ಮರ್ ಕಾರ್ನರ್), CSC, ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಅಥವಾ ಕೃಷಿ ಕಚೇರಿಗೆ ಭೇಟಿ ನೀಡಿ.|ಆಧಾರ್, ಬ್ಯಾಂಕ್ ಖಾತೆ, ಭೂ ದಾಖಲೆ ಮತ್ತು ಬಿತ್ತನೆ ವಿವರಗಳನ್ನು ನೀಡಿ.|ಪ್ರೀಮಿಯಂನ ನಿಮ್ಮ ಸಣ್ಣ ಪಾಲು ಪಾವತಿಸಿ ಮತ್ತು ರಸೀದಿ ಇಟ್ಟುಕೊಳ್ಳಿ.|ಬೆಳೆ ಹಾನಿಯಾದರೆ 72 ಗಂಟೆಗಳೊಳಗೆ ಬೆಳೆ ವಿಮೆ ಆ್ಯಪ್ ಅಥವಾ ಸಹಾಯವಾಣಿ 14447 ಮೂಲಕ ತಿಳಿಸಿ.',
 'Online at pmfby.gov.in, or at a CSC, your bank branch or the agriculture office.',
 'pmfby.gov.in ನಲ್ಲಿ ಆನ್ಲೈನ್, ಅಥವಾ CSC, ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆ ಅಥವಾ ಕೃಷಿ ಕಚೇರಿಯಲ್ಲಿ.',
 'https://pmfby.gov.in/', 1),

('Kisan Credit Card', 'ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್', 'Farm Credit', 'ಕೃಷಿ ಸಾಲ', 1998,
 'Gives farmers easy bank credit for seeds, fertilizer and other farming needs. Interest is low, and farmers who repay on time get extra interest relief.',
 'ಬೀಜ, ಗೊಬ್ಬರ ಮತ್ತು ಇತರ ಕೃಷಿ ಖರ್ಚುಗಳಿಗೆ ರೈತರಿಗೆ ಬ್ಯಾಂಕ್ ನಿಂದ ಸುಲಭ ಸಾಲ ನೀಡುತ್ತದೆ. ಬಡ್ಡಿ ಕಡಿಮೆ, ಮತ್ತು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಮರುಪಾವತಿ ಮಾಡುವ ರೈತರಿಗೆ ಹೆಚ್ಚುವರಿ ಬಡ್ಡಿ ರಿಯಾಯಿತಿ ಸಿಗುತ್ತದೆ.',
 'Farmers who own and cultivate land, tenant farmers, oral lessees, sharecroppers and farmer groups (SHG or JLG). The loan limit depends on your land and crops.',
 'ಸ್ವಂತ ಭೂಮಿಯಲ್ಲಿ ಬೇಸಾಯ ಮಾಡುವ ರೈತರು, ಹಿಡುವಳಿದಾರ ರೈತರು, ಮೌಖಿಕ ಗುತ್ತಿಗೆದಾರರು, ಪಾಲುದಾರ ರೈತರು ಮತ್ತು ರೈತ ಗುಂಪುಗಳು (SHG ಅಥವಾ JLG). ಸಾಲದ ಮಿತಿ ನಿಮ್ಮ ಭೂಮಿ ಮತ್ತು ಬೆಳೆಯನ್ನು ಅವಲಂಬಿಸಿರುತ್ತದೆ.',
 'Visit the nearest bank branch (cooperative, commercial or rural bank) and ask for the Kisan Credit Card form.|Fill in the form with your details and land information.|Submit the form with your documents.|The bank checks your land records and decides your credit limit.|Once approved, you receive your card or passbook and can use the limit as needed.',
 'ಹತ್ತಿರದ ಬ್ಯಾಂಕ್ ಶಾಖೆಗೆ (ಸಹಕಾರಿ, ವಾಣಿಜ್ಯ ಅಥವಾ ಗ್ರಾಮೀಣ ಬ್ಯಾಂಕ್) ಹೋಗಿ ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಅರ್ಜಿ ಕೇಳಿ.|ಅರ್ಜಿಯಲ್ಲಿ ನಿಮ್ಮ ವಿವರ ಮತ್ತು ಜಮೀನಿನ ಮಾಹಿತಿ ತುಂಬಿ.|ದಾಖಲೆಗಳೊಂದಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.|ಬ್ಯಾಂಕ್ ನಿಮ್ಮ ಭೂ ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ ಸಾಲದ ಮಿತಿ ನಿರ್ಧರಿಸುತ್ತದೆ.|ಮಂಜೂರಾದ ನಂತರ ಕಾರ್ಡ್ ಅಥವಾ ಪಾಸ್ ಬುಕ್ ಸಿಗುತ್ತದೆ; ಮಿತಿಯೊಳಗೆ ಅಗತ್ಯಕ್ಕೆ ತಕ್ಕಂತೆ ಬಳಸಬಹುದು.',
 'Your nearest bank branch. Some banks also accept Kisan Credit Card applications online.',
 'ನಿಮ್ಮ ಹತ್ತಿರದ ಬ್ಯಾಂಕ್ ಶಾಖೆ. ಕೆಲವು ಬ್ಯಾಂಕ್ ಗಳು ಆನ್ಲೈನ್ ಅರ್ಜಿಯನ್ನೂ ಸ್ವೀಕರಿಸುತ್ತವೆ.',
 'https://www.myscheme.gov.in/schemes/kcc', 1),

('Soil Health Card', 'ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್', 'Soil Testing', 'ಮಣ್ಣು ಪರೀಕ್ಷೆ', 2015,
 'Tests your soil at no cost and gives a card that shows which nutrients your soil has or lacks, with advice on the right fertilizer for your crop.',
 'ಉಚಿತವಾಗಿ ನಿಮ್ಮ ಮಣ್ಣನ್ನು ಪರೀಕ್ಷಿಸಿ, ಮಣ್ಣಿನಲ್ಲಿ ಯಾವ ಪೋಷಕಾಂಶಗಳಿವೆ ಅಥವಾ ಕೊರತೆ ಇದೆ ಎಂದು ತೋರಿಸುವ ಕಾರ್ಡ್ ನೀಡುತ್ತದೆ ಮತ್ತು ನಿಮ್ಮ ಬೆಳೆಗೆ ಸರಿಯಾದ ಗೊಬ್ಬರದ ಸಲಹೆ ನೀಡುತ್ತದೆ.',
 'All farmers who have cultivable land, owned or leased. There is no income limit.',
 'ಸ್ವಂತ ಅಥವಾ ಗುತ್ತಿಗೆ ಭೂಮಿ ಹೊಂದಿರುವ ಎಲ್ಲಾ ರೈತರು. ಆದಾಯದ ಮಿತಿ ಇಲ್ಲ.',
 'Contact your nearest Raitha Samparka Kendra or agriculture office.|Give your name, survey number and mobile number.|A soil sample is collected from your field, or you bring one.|The sample is tested in a soil testing laboratory.|You receive your Soil Health Card. You can also download it from soilhealth.dac.gov.in.',
 'ಹತ್ತಿರದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ ಅಥವಾ ಕೃಷಿ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.|ನಿಮ್ಮ ಹೆಸರು, ಸರ್ವೆ ಸಂಖ್ಯೆ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನೀಡಿ.|ನಿಮ್ಮ ಹೊಲದಿಂದ ಮಣ್ಣಿನ ಮಾದರಿ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ, ಅಥವಾ ನೀವೇ ತರಬಹುದು.|ಮಾದರಿಯನ್ನು ಮಣ್ಣು ಪರೀಕ್ಷಾ ಪ್ರಯೋಗಾಲಯದಲ್ಲಿ ಪರೀಕ್ಷಿಸಲಾಗುತ್ತದೆ.|ನಿಮಗೆ ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಸಿಗುತ್ತದೆ. soilhealth.dac.gov.in ನಿಂದಲೂ ಡೌನ್ಲೋಡ್ ಮಾಡಬಹುದು.',
 'Raitha Samparka Kendra, agriculture office or soil testing laboratory. Cards can be tracked and downloaded at soilhealth.dac.gov.in.',
 'ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ, ಕೃಷಿ ಕಚೇರಿ ಅಥವಾ ಮಣ್ಣು ಪರೀಕ್ಷಾ ಪ್ರಯೋಗಾಲಯ. ಕಾರ್ಡ್ ಅನ್ನು soilhealth.dac.gov.in ನಲ್ಲಿ ಪರಿಶೀಲಿಸಬಹುದು ಮತ್ತು ಡೌನ್ಲೋಡ್ ಮಾಡಬಹುದು.',
 'https://soilhealth.dac.gov.in/', 1),

('PM Krishi Sinchayee Yojana (Drip and Sprinkler Subsidy)', 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಕೃಷಿ ಸಿಂಚಾಯಿ ಯೋಜನೆ (ಹನಿ ಮತ್ತು ತುಂತುರು ನೀರಾವರಿ ಸಹಾಯಧನ)', 'Irrigation Subsidy', 'ನೀರಾವರಿ ಸಹಾಯಧನ', 2015,
 'Helps you save water by giving a subsidy to set up drip or sprinkler irrigation on your farm.',
 'ನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ಹನಿ ಅಥವಾ ತುಂತುರು ನೀರಾವರಿ ಅಳವಡಿಸಲು ಸಹಾಯಧನ ನೀಡಿ ನೀರು ಉಳಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
 'Farmers with cultivable land, for up to 5 hectares. Central support is 55% of the cost for small and marginal farmers and 45% for others. The state may add more, so confirm with the department.',
 'ಕೃಷಿ ಯೋಗ್ಯ ಭೂಮಿ ಹೊಂದಿರುವ ರೈತರು, ಗರಿಷ್ಠ 5 ಹೆಕ್ಟೇರ್ ವರೆಗೆ. ಕೇಂದ್ರದ ಸಹಾಯಧನ ಸಣ್ಣ ಮತ್ತು ಅತಿಸಣ್ಣ ರೈತರಿಗೆ ವೆಚ್ಚದ 55% ಮತ್ತು ಇತರರಿಗೆ 45%. ರಾಜ್ಯ ಹೆಚ್ಚುವರಿ ನೆರವು ನೀಡಬಹುದು, ಆದ್ದರಿಂದ ಇಲಾಖೆಯಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
 'Contact the Horticulture or Agriculture Department office at your taluk.|Get a cost estimate from a drip or sprinkler dealer registered with the department.|Submit the application with your documents.|The department inspects your field and approves the application.|Install the system. The subsidy is paid after the department verifies the installation.',
 'ನಿಮ್ಮ ತಾಲ್ಲೂಕಿನ ತೋಟಗಾರಿಕೆ ಅಥವಾ ಕೃಷಿ ಇಲಾಖೆ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.|ಇಲಾಖೆಯಲ್ಲಿ ನೋಂದಾಯಿತ ಹನಿ ಅಥವಾ ತುಂತುರು ನೀರಾವರಿ ಡೀಲರ್ ನಿಂದ ವೆಚ್ಚದ ಅಂದಾಜು ಪತ್ರ ಪಡೆಯಿರಿ.|ದಾಖಲೆಗಳೊಂದಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.|ಇಲಾಖೆ ನಿಮ್ಮ ಹೊಲ ಪರಿಶೀಲಿಸಿ ಅರ್ಜಿಯನ್ನು ಅನುಮೋದಿಸುತ್ತದೆ.|ವ್ಯವಸ್ಥೆ ಅಳವಡಿಸಿ. ಇಲಾಖೆ ಪರಿಶೀಲಿಸಿದ ನಂತರ ಸಹಾಯಧನ ಬಿಡುಗಡೆಯಾಗುತ್ತದೆ.',
 'Horticulture or Agriculture Department office at your taluk, or your nearest Raitha Samparka Kendra.',
 'ನಿಮ್ಮ ತಾಲ್ಲೂಕಿನ ತೋಟಗಾರಿಕೆ ಅಥವಾ ಕೃಷಿ ಇಲಾಖೆ ಕಚೇರಿ, ಅಥವಾ ಹತ್ತಿರದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ.',
 'https://pmksy.gov.in/', 1);


-- DOCUMENT
INSERT INTO document (document_name_en, document_name_kn) VALUES
('Aadhaar Card',                       'ಆಧಾರ್ ಕಾರ್ಡ್'),
('Bank Passbook',                      'ಬ್ಯಾಂಕ್ ಪಾಸ್ ಬುಕ್'),
('Land Record (RTC / Pahani)',         'ಭೂ ದಾಖಲೆ (ಪಹಣಿ / ಆರ್ ಟಿ ಸಿ)'),
('Mobile Number linked to Aadhaar',    'ಆಧಾರ್ ಗೆ ಜೋಡಿಸಿದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ'),
('Passport-size Photo',                'ಪಾಸ್ ಪೋರ್ಟ್ ಗಾತ್ರದ ಫೋಟೋ'),
('Crop Sowing Details',                'ಬಿತ್ತನೆ ವಿವರ (ಬೆಳೆ ಮತ್ತು ವಿಸ್ತೀರ್ಣ)'),
('Filled Application Form',            'ಭರ್ತಿ ಮಾಡಿದ ಅರ್ಜಿ ನಮೂನೆ'),
('Estimate from Registered Dealer',    'ನೋಂದಾಯಿತ ಡೀಲರ್ ನಿಂದ ಅಂದಾಜು ಪತ್ರ');


-- SCHEME_DOCUMENT (which documents each scheme needs)
-- Scheme ids: 1 PM-KISAN, 2 PMFBY, 3 KCC, 4 Soil Health Card, 5 PMKSY
INSERT INTO scheme_document (scheme_id, document_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4),
(2, 1), (2, 2), (2, 3), (2, 6),
(3, 1), (3, 3), (3, 5), (3, 7),
(4, 1), (4, 3), (4, 4),
(5, 1), (5, 2), (5, 3), (5, 8);
