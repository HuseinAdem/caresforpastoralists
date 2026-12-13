-- Program results report: creates impact_results and seeds the nine
-- achieved-result records. Idempotent: CREATE IF NOT EXISTS + DELETE/INSERT.

CREATE TABLE IF NOT EXISTS impact_results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL,
  result_value VARCHAR(64) NOT NULL,
  result_label VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELETE FROM impact_results;

INSERT INTO impact_results (title, summary, result_value, result_label, sort_order) VALUES
('Entrepreneurship and Employability Skills Development',
 'Comprehensive entrepreneurship, business management, financial literacy, and employability training for vulnerable women and youth, with coaching, mentoring, and business development support.',
 '275', 'Women & youth completed skills training', 1),

('Climate-Smart Agriculture and Resilience Building',
 'Climate adaptation package covering climate-smart agriculture, sustainable land management, climate risk awareness, and resilient livelihood strategies, promoted through awareness sessions and practical demonstrations.',
 '1,500', 'Households adopted resilience practices', 2),

('Women''s and Youth Economic Empowerment',
 'Targeted mentoring, business follow-up support, market linkage facilitation, and enterprise development guidance for women and youth establishing or strengthening livelihood activities.',
 '180', 'Women & youth started or expanded income activities', 3),

('SRHR and Life Skills Education',
 'Youth-centered awareness sessions on sexual and reproductive health rights, life skills, adolescent wellbeing, personal development, and health-seeking behavior, alongside community engagement for supportive environments.',
 '1,200', 'Adolescents & young people reached', 4),

('Gender Equality and Women''s Empowerment',
 'Gender considerations mainstreamed across all project components, plus targeted interventions strengthening women''s participation, leadership, economic engagement, and access to development opportunities.',
 '60%+', 'Of direct beneficiaries were women & girls', 5),

('Strengthening Community Institutions',
 'Organizational capacity strengthening, technical mentoring, leadership development training, and institutional coaching for community groups, grassroots organizations, and local development structures.',
 '50', 'Community groups & institutions strengthened', 6),

('Evidence-Based Advocacy and Awareness Raising',
 'Advocacy and awareness campaigns on gender equality, women''s economic empowerment, agriculture, WASH, family planning, and social development, with capacity-building sessions for communities.',
 '1,450', 'Beneficiaries reached through advocacy', 7),

('Education Access for Out-of-School Children',
 'Identification of vulnerable out-of-school children plus targeted enrollment, awareness, and community mobilization initiatives to support their return to education.',
 '250', 'Children gained access to education', 8),

('GBV, FGM and Child Marriage Prevention',
 'Community dialogues, awareness campaigns, capacity-building activities, and engagement with key influencers and local leaders to prevent gender-based violence, FGM, and child marriage.',
 '1,500', 'Community members reached', 9);
