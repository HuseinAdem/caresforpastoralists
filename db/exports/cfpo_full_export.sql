-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: cfpo
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admin_users`
--

DROP TABLE IF EXISTS `admin_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_users` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT (uuid()),
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin_users`
--

LOCK TABLES `admin_users` WRITE;
/*!40000 ALTER TABLE `admin_users` DISABLE KEYS */;
INSERT INTO `admin_users` VALUES ('4521907f-8b90-11f1-845f-040e3cde11f9','admin@cfpoethiopia.org','CFPO Administrator','$2a$12$4DgMyZHsaYJ0JPHgfdPuY.joudR3MlVhgcfxI4JnqYwpEo12nN42W',1,'2026-07-29 20:58:37','2026-07-29 20:58:37');
/*!40000 ALTER TABLE `admin_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_messages` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT (uuid()),
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
INSERT INTO `contact_messages` VALUES ('ce9b2eb9-f344-11f1-99f3-040e3cde11f9','Debug Test','debug@example.com','Test','End-to-end debug check','2026-12-08 20:20:27');
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `donations`
--

DROP TABLE IF EXISTS `donations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `donations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT (uuid()),
  `donor_name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `donor_email` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount_usd` decimal(10,2) NOT NULL,
  `frequency` enum('once','monthly') COLLATE utf8mb4_unicode_ci NOT NULL,
  `program_slug` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_provider_ref` text COLLATE utf8mb4_unicode_ci,
  `status` enum('pending','completed','failed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `donations`
--

LOCK TABLES `donations` WRITE;
/*!40000 ALTER TABLE `donations` DISABLE KEYS */;
/*!40000 ALTER TABLE `donations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `events`
--

DROP TABLE IF EXISTS `events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events` (
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_date` date NOT NULL,
  `event_time` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `location_detail` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `summary` text COLLATE utf8mb4_unicode_ci,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`slug`),
  KEY `idx_events_event_date` (`event_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events`
--

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
INSERT INTO `events` VALUES ('new-idea-170788','new idea','2026-08-15','2:00 PM','Addis Ababa','Addis Ababa, Bole, roma1',NULL,'this is good','/uploads/2.jpg'),('news-of-news-962309','news of news','2026-09-12','2:00 PM','Addis Ababa','Addis Ababa, Bole, roma1',NULL,'this is for cross check purpose','/uploads/3.jpg');
/*!40000 ALTER TABLE `events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `gallery_items`
--

DROP TABLE IF EXISTS `gallery_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `gallery_items` (
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `caption` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`slug`),
  KEY `idx_gallery_created_at` (`created_at` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `gallery_items`
--

LOCK TABLES `gallery_items` WRITE;
/*!40000 ALTER TABLE `gallery_items` DISABLE KEYS */;
INSERT INTO `gallery_items` VALUES ('new-lists-photo-237048','new lists photo','the following is our photos','our work','/uploads/4.jpg','2026-08-11 22:43:57');
/*!40000 ALTER TABLE `gallery_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `impact_results`
--

DROP TABLE IF EXISTS `impact_results`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `impact_results` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `summary` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `result_value` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `result_label` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `impact_results`
--

LOCK TABLES `impact_results` WRITE;
/*!40000 ALTER TABLE `impact_results` DISABLE KEYS */;
INSERT INTO `impact_results` VALUES (1,'Entrepreneurship and Employability Skills Development','Comprehensive entrepreneurship, business management, financial literacy, and employability training for vulnerable women and youth, with coaching, mentoring, and business development support.','275','Women & youth completed skills training',1),(2,'Climate-Smart Agriculture and Resilience Building','Climate adaptation package covering climate-smart agriculture, sustainable land management, climate risk awareness, and resilient livelihood strategies, promoted through awareness sessions and practical demonstrations.','1,500','Households adopted resilience practices',2),(3,'Women\'s and Youth Economic Empowerment','Targeted mentoring, business follow-up support, market linkage facilitation, and enterprise development guidance for women and youth establishing or strengthening livelihood activities.','180','Women & youth started or expanded income activities',3),(4,'SRHR and Life Skills Education','Youth-centered awareness sessions on sexual and reproductive health rights, life skills, adolescent wellbeing, personal development, and health-seeking behavior, alongside community engagement for supportive environments.','1,200','Adolescents & young people reached',4),(5,'Gender Equality and Women\'s Empowerment','Gender considerations mainstreamed across all project components, plus targeted interventions strengthening women\'s participation, leadership, economic engagement, and access to development opportunities.','60%+','Of direct beneficiaries were women & girls',5),(6,'Strengthening Community Institutions','Organizational capacity strengthening, technical mentoring, leadership development training, and institutional coaching for community groups, grassroots organizations, and local development structures.','50','Community groups & institutions strengthened',6),(7,'Evidence-Based Advocacy and Awareness Raising','Advocacy and awareness campaigns on gender equality, women\'s economic empowerment, agriculture, WASH, family planning, and social development, with capacity-building sessions for communities.','1,450','Beneficiaries reached through advocacy',7),(8,'Education Access for Out-of-School Children','Identification of vulnerable out-of-school children plus targeted enrollment, awareness, and community mobilization initiatives to support their return to education.','250','Children gained access to education',8),(9,'GBV, FGM and Child Marriage Prevention','Community dialogues, awareness campaigns, capacity-building activities, and engagement with key influencers and local leaders to prevent gender-based violence, FGM, and child marriage.','1,500','Community members reached',9);
/*!40000 ALTER TABLE `impact_results` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `impact_stats`
--

DROP TABLE IF EXISTS `impact_stats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `impact_stats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `value` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `label` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `impact_stats`
--

LOCK TABLES `impact_stats` WRITE;
/*!40000 ALTER TABLE `impact_stats` DISABLE KEYS */;
INSERT INTO `impact_stats` VALUES (17,'6,355','People reached across programs',1),(18,'60%+','Direct beneficiaries who are women & girls',2),(19,'275','Women & youth entrepreneurship graduates',3),(20,'250','Out-of-school children returned to education',4);
/*!40000 ALTER TABLE `impact_stats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `newsletter_subscribers`
--

DROP TABLE IF EXISTS `newsletter_subscribers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `newsletter_subscribers` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT (uuid()),
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subscribed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `newsletter_subscribers`
--

LOCK TABLES `newsletter_subscribers` WRITE;
/*!40000 ALTER TABLE `newsletter_subscribers` DISABLE KEYS */;
INSERT INTO `newsletter_subscribers` VALUES ('cecad39f-f344-11f1-99f3-040e3cde11f9','debug@example.com','2026-12-08 20:20:27');
/*!40000 ALTER TABLE `newsletter_subscribers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `posts`
--

DROP TABLE IF EXISTS `posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `posts` (
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `excerpt` text COLLATE utf8mb4_unicode_ci,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `author` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` text COLLATE utf8mb4_unicode_ci,
  `published_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`slug`),
  KEY `idx_posts_published_at` (`published_at` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `posts`
--

LOCK TABLES `posts` WRITE;
/*!40000 ALTER TABLE `posts` DISABLE KEYS */;
INSERT INTO `posts` VALUES ('news-622424','News','this is new excerpt','this is good exceprt','our work','Husen Adem',NULL,'2026-08-11 21:10:22');
/*!40000 ALTER TABLE `posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `programs`
--

DROP TABLE IF EXISTS `programs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `programs` (
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `summary` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` text COLLATE utf8mb4_unicode_ci,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `short_title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `stats` json DEFAULT NULL,
  PRIMARY KEY (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `programs`
--

LOCK TABLES `programs` WRITE;
/*!40000 ALTER TABLE `programs` DISABLE KEYS */;
INSERT INTO `programs` VALUES ('civic-engagement-community-development','Civic Engagement and Community Development','Strengthening community participation in local planning, budgeting, and oversight of public services.','We train community members and local leaders in participatory planning, budget tracking, and citizen feedback mechanisms, connecting communities to government service providers.\r\n\r\nCommunity scorecards and public expenditure tracking help residents monitor service quality, while civic education builds the confidence to engage constructively with local institutions.','governance',NULL,'2026-12-08 03:16:27','Civic Engagement','[]'),('community-health-promotion','Community Health Promotion','Raising community awareness of disease prevention, nutrition, and healthy behaviors through trusted local channels.','We train community health promoters and peer educators who deliver prevention messaging on sanitation, nutrition, reproductive health, and disease control in local languages.\r\n\r\nHealth campaigns combine house-to-house visits, community dialogues, and radio messaging, reaching households that facility-based services miss.','health',NULL,'2026-12-08 03:16:27','Health Promotion','[]'),('education-child-protection','Education and Child Protection','Keeping children in school and protecting them from harm through community-based safeguarding.','We support learner retention through school feeding, learning materials, and parent-teacher engagement, with attention to girls\' education and children with disabilities.\r\n\r\nChild protection committees trained in identification and referral help communities respond safely to abuse, neglect, and exploitation, linking children to formal services when needed.','education',NULL,'2026-12-08 03:16:27','Education','[]'),('environmental-climate-resilience','Environmental Protection and Climate Resilience','Restoring landscapes and building community resilience to climate change through local natural resource management.','We support communities to map, rest, and rehabilitate rangeland and watersheds, combining indigenous knowledge with climate-smart land management.\r\n\r\nEcosystem restoration, drought early-warning systems, and community-based disaster preparedness reduce exposure to climate shocks and protect the resource base that livelihoods depend on.','nature',NULL,'2026-12-08 03:16:27','Environment','[]'),('food-security-climate-smart-agriculture','Food Security and Climate-Smart Agriculture','Strengthening household food production and climate-smart farming so families stay food secure through shocks.','We support smallholder farmers and agro-pastoral households to improve production while adapting to a changing climate. Programming combines drought-tolerant seed, water-efficient practices, and farm diversification.\r\n\r\nSoil and water conservation, backyard gardening, and climate information services help households smooth production across seasons. Farmer field schools and demonstration plots spread proven practices through peer learning.','livelihoods',NULL,'2026-12-08 03:16:27','Food Security','[]'),('health','Health','Improving access to preventive and essential health services in underserved pastoralist communities.','We strengthen community-level health systems by training health extension workers, supporting outreach clinics, and promoting healthy household practices.\r\n\r\nProgramming focuses on maternal and child health, nutrition, disease prevention, and referrals to facility-based care, delivered through trusted community structures.','health',NULL,'2026-12-08 03:16:27','Health','[]'),('humanitarian-response','Humanitarian Response','Delivering timely, principled assistance to communities affected by drought, displacement, and other shocks.','When crises hit, we scale up emergency food, water, shelter, and protection assistance using pre-positioned supplies and trained community response teams.\r\n\r\nOur humanitarian work follows accountability principles — affected communities participate in needs assessment, distribution, and feedback — and transitions into early recovery as conditions stabilize.','operations',NULL,'2026-12-08 03:16:27','Humanitarian','[]'),('livelihoods-economic-recovery','Livelihoods and Economic Recovery','Helping households rebuild and diversify income through savings groups, skills training, and market access.','Many families depend on livestock and rain-fed farming, both increasingly unpredictable. We work with households to diversify income so a single bad season does not undo years of progress.\r\n\r\nCommunity Self-Help Groups pool savings and issue small loans, while practical training covers bookkeeping, trade skills, and produce marketing. Groups graduate into independent cooperatives that outlast our direct involvement.','livelihoods',NULL,'2026-12-08 03:16:27','Livelihoods','[]'),('peace-building-social-cohesion','Peace Building and Social Cohesion','Strengthening social cohesion and resolving resource conflicts through inclusive community dialogue.','Resource scarcity and displacement can strain community relations. We facilitate inter-community dialogues, mediation support, and inclusive planning processes that give marginalized groups a voice.\r\n\r\nJoint problem-solving platforms bring leaders, elders, women, youth, and displaced households together to agree on shared resource management and conflict-resolution mechanisms.','peace',NULL,'2026-12-08 03:16:27','Peace & Cohesion','[]'),('wash','Water, Sanitation, and Hygiene (WASH)','Expanding safe water access and improving sanitation and hygiene behavior in remote communities.','We rehabilitate and protect water points, support community water management committees, and promote household sanitation and hygiene practices.\r\n\r\nSustainable water services reduce time burdens — especially for women and girls — and lower the incidence of waterborne disease across the communities we serve.','water',NULL,'2026-12-08 03:16:27','WASH','[]'),('womens-girls-empowerment','Women\'s and Girls\' Empowerment','Advancing women\'s economic, social, and decision-making power across program areas.','We promote women\'s participation in savings groups, cooperative leadership, and community decision-making, while addressing the social norms and care burdens that limit opportunity.\r\n\r\nGirls receive targeted support through mentorship, life-skills training, and safe spaces that build confidence and keep them connected to education and income pathways.','leadership',NULL,'2026-12-08 03:16:27','Women & Girls','[]'),('youth-entrepreneurship','Entrepreneurship for Unemployed Youth','Equipping young people with vocational skills and startup support to create their own livelihoods.','With youth unemployment rising, we run vocational training linked to local market demand — trades, digital skills, and agro-processing — followed by mentorship and seed grants for viable businesses.\r\n\r\nYouth enterprise groups also receive financial literacy and group savings support, helping graduates launch and sustain income-generating activities.','operations',NULL,'2026-12-08 03:16:27','Youth Enterprise','[]');
/*!40000 ALTER TABLE `programs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'cfpo'
--

--
-- Dumping routines for database 'cfpo'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10  5:33:33
