-- Replaces the programs table content with CFPO's official thematic areas.
-- Idempotent: DELETE + INSERT produces the same result on every run.

DELETE FROM programs;

INSERT INTO programs (slug, title, short_title, summary, description, icon, stats, image_url) VALUES
('food-security-climate-smart-agriculture', 'Food Security and Climate-Smart Agriculture', 'Food Security',
 'Strengthening household food production and climate-smart farming so families stay food secure through shocks.',
 'We support smallholder farmers and agro-pastoral households to improve production while adapting to a changing climate. Programming combines drought-tolerant seed, water-efficient practices, and farm diversification.

Soil and water conservation, backyard gardening, and climate information services help households smooth production across seasons. Farmer field schools and demonstration plots spread proven practices through peer learning.',
 'livelihoods', '[]', NULL),

('livelihoods-economic-recovery', 'Livelihoods and Economic Recovery', 'Livelihoods',
 'Helping households rebuild and diversify income through savings groups, skills training, and market access.',
 'Many families depend on livestock and rain-fed farming, both increasingly unpredictable. We work with households to diversify income so a single bad season does not undo years of progress.

Community Self-Help Groups pool savings and issue small loans, while practical training covers bookkeeping, trade skills, and produce marketing. Groups graduate into independent cooperatives that outlast our direct involvement.',
 'livelihoods', '[]', NULL),

('health', 'Health', 'Health',
 'Improving access to preventive and essential health services in underserved pastoralist communities.',
 'We strengthen community-level health systems by training health extension workers, supporting outreach clinics, and promoting healthy household practices.

Programming focuses on maternal and child health, nutrition, disease prevention, and referrals to facility-based care, delivered through trusted community structures.',
 'health', '[]', NULL),

('wash', 'Water, Sanitation, and Hygiene (WASH)', 'WASH',
 'Expanding safe water access and improving sanitation and hygiene behavior in remote communities.',
 'We rehabilitate and protect water points, support community water management committees, and promote household sanitation and hygiene practices.

Sustainable water services reduce time burdens — especially for women and girls — and lower the incidence of waterborne disease across the communities we serve.',
 'water', '[]', NULL),

('education-child-protection', 'Education and Child Protection', 'Education',
 'Keeping children in school and protecting them from harm through community-based safeguarding.',
 'We support learner retention through school feeding, learning materials, and parent-teacher engagement, with attention to girls'' education and children with disabilities.

Child protection committees trained in identification and referral help communities respond safely to abuse, neglect, and exploitation, linking children to formal services when needed.',
 'education', '[]', NULL),

('womens-girls-empowerment', 'Women''s and Girls'' Empowerment', 'Women & Girls',
 'Advancing women''s economic, social, and decision-making power across program areas.',
 'We promote women''s participation in savings groups, cooperative leadership, and community decision-making, while addressing the social norms and care burdens that limit opportunity.

Girls receive targeted support through mentorship, life-skills training, and safe spaces that build confidence and keep them connected to education and income pathways.',
 'leadership', '[]', NULL),

('youth-entrepreneurship', 'Entrepreneurship for Unemployed Youth', 'Youth Enterprise',
 'Equipping young people with vocational skills and startup support to create their own livelihoods.',
 'With youth unemployment rising, we run vocational training linked to local market demand — trades, digital skills, and agro-processing — followed by mentorship and seed grants for viable businesses.

Youth enterprise groups also receive financial literacy and group savings support, helping graduates launch and sustain income-generating activities.',
 'operations', '[]', NULL),

('humanitarian-response', 'Humanitarian Response', 'Humanitarian',
 'Delivering timely, principled assistance to communities affected by drought, displacement, and other shocks.',
 'When crises hit, we scale up emergency food, water, shelter, and protection assistance using pre-positioned supplies and trained community response teams.

Our humanitarian work follows accountability principles — affected communities participate in needs assessment, distribution, and feedback — and transitions into early recovery as conditions stabilize.',
 'operations', '[]', NULL),

('community-health-promotion', 'Community Health Promotion', 'Health Promotion',
 'Raising community awareness of disease prevention, nutrition, and healthy behaviors through trusted local channels.',
 'We train community health promoters and peer educators who deliver prevention messaging on sanitation, nutrition, reproductive health, and disease control in local languages.

Health campaigns combine house-to-house visits, community dialogues, and radio messaging, reaching households that facility-based services miss.',
 'health', '[]', NULL),

('environmental-climate-resilience', 'Environmental Protection and Climate Resilience', 'Environment',
 'Restoring landscapes and building community resilience to climate change through local natural resource management.',
 'We support communities to map, rest, and rehabilitate rangeland and watersheds, combining indigenous knowledge with climate-smart land management.

Ecosystem restoration, drought early-warning systems, and community-based disaster preparedness reduce exposure to climate shocks and protect the resource base that livelihoods depend on.',
 'nature', '[]', NULL),

('peace-building-social-cohesion', 'Peace Building and Social Cohesion', 'Peace & Cohesion',
 'Strengthening social cohesion and resolving resource conflicts through inclusive community dialogue.',
 'Resource scarcity and displacement can strain community relations. We facilitate inter-community dialogues, mediation support, and inclusive planning processes that give marginalized groups a voice.

Joint problem-solving platforms bring leaders, elders, women, youth, and displaced households together to agree on shared resource management and conflict-resolution mechanisms.',
 'peace', '[]', NULL),

('civic-engagement-community-development', 'Civic Engagement and Community Development', 'Civic Engagement',
 'Strengthening community participation in local planning, budgeting, and oversight of public services.',
 'We train community members and local leaders in participatory planning, budget tracking, and citizen feedback mechanisms, connecting communities to government service providers.

Community scorecards and public expenditure tracking help residents monitor service quality, while civic education builds the confidence to engage constructively with local institutions.',
 'governance', '[]', NULL);
