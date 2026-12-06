/* StudyHub reference seed from StudyHub_Documentation.docx, section 15.
   Universities, Faculties, Subjects only; source positional relationships preserved.
*/
USE StudyHub;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
GO
IF DB_NAME() <> N'StudyHub' THROW 51100, 'Run this seed only in StudyHub.', 1;
GO
CREATE TABLE #U (SourceID INT PRIMARY KEY, Name NVARCHAR(200) NOT NULL);
CREATE TABLE #F (SourceID INT PRIMARY KEY, UniversityName NVARCHAR(200) NOT NULL, Name NVARCHAR(200) NOT NULL);
CREATE TABLE #S (SourceID INT PRIMARY KEY, FacultyName NVARCHAR(200) NOT NULL, Name NVARCHAR(200) NOT NULL);
INSERT INTO #U VALUES
        (1, N'Azerbaijan State Oil and Industry University'),
        (2, N'Baku State University'),
        (3, N'Azerbaijan Technical University'),
        (4, N'ADA University'),
        (5, N'Khazar University'),
        (6, N'Baku Engineering University'),
        (7, N'Azerbaijan University'),
        (8, N'Western Caspian University'),
        (9, N'Azerbaijan University of Languages'),
        (10, N'Azerbaijan Medical University'),
        (11, N'Azerbaijan State Pedagogical University'),
        (12, N'Azerbaijan State University of Economics'),
        (13, N'Baku Slavic University'),
        (14, N'Nakhchivan State University'),
        (15, N'Ganja State University'),
        (16, N'Sumgayit State University'),
        (17, N'Lankaran State University'),
        (18, N'Mingachevir State University'),
        (19, N'Azerbaijan State Academy of Fine Arts'),
        (20, N'Azerbaijan State Agricultural University'),
        (21, N'Azerbaijan Tourism and Management University'),
        (22, N'Baku Higher Oil School'),
        (23, N'National Aviation Academy'),
        (24, N'Azerbaijan State Marine Academy'),
        (25, N'Odlar Yurdu University'),
        (26, N'Baku Eurasian University'),
        (27, N'Azerbaijan Cooperation University'),
        (28, N'Azerbaijan Sports Academy'),
        (29, N'Azerbaijan University of Architecture and Construction'),
        (30, N'Azerbaijan State Customs Academy'),
        (31, N'Azerbaijan Finance and Economics College'),
        (32, N'Baku Music Academy'),
        (33, N'Azerbaijan National Conservatory'),
        (34, N'Azerbaijan State Culture and Arts University'),
        (35, N'Police Academy of Azerbaijan'),
        (36, N'Military Academy of Azerbaijan'),
        (37, N'Azerbaijan Diplomatic Academy'),
        (38, N'Azerbaijan Technical College'),
        (39, N'Baku Business University'),
        (40, N'Ganja Technical College'),
        (41, N'Nakhchivan Teachers Institute'),
        (42, N'Azerbaijan State University of Culture'),
        (43, N'Baku Computer Science Institute'),
        (44, N'Azerbaijan Research University'),
        (45, N'Caspian International University'),
        (46, N'Baku International University'),
        (47, N'Azerbaijan Digital University'),
        (48, N'Azerbaijan Science University'),
        (49, N'Baku Innovation University'),
        (50, N'Azerbaijan Modern University');
INSERT INTO #F VALUES
        (1, N'Azerbaijan State Oil and Industry University', N'Information Technologies'),
        (2, N'Baku State University', N'Computer Science'),
        (3, N'Azerbaijan Technical University', N'Engineering'),
        (4, N'ADA University', N'Business Administration'),
        (5, N'Khazar University', N'Economics'),
        (6, N'Baku Engineering University', N'Mechanical Engineering'),
        (7, N'Azerbaijan University', N'Information Systems'),
        (8, N'Western Caspian University', N'Finance'),
        (9, N'Azerbaijan University of Languages', N'Foreign Languages'),
        (10, N'Azerbaijan Medical University', N'Medicine'),
        (11, N'Azerbaijan State Pedagogical University', N'Education'),
        (12, N'Azerbaijan State University of Economics', N'Accounting'),
        (13, N'Baku Slavic University', N'Philology'),
        (14, N'Nakhchivan State University', N'Mathematics'),
        (15, N'Ganja State University', N'Physics'),
        (16, N'Sumgayit State University', N'Chemistry'),
        (17, N'Lankaran State University', N'Biology'),
        (18, N'Mingachevir State University', N'Environmental Studies'),
        (19, N'Azerbaijan State Academy of Fine Arts', N'Arts'),
        (20, N'Azerbaijan State Agricultural University', N'Agriculture'),
        (21, N'Azerbaijan Tourism and Management University', N'Tourism'),
        (22, N'Baku Higher Oil School', N'Petroleum Engineering'),
        (23, N'National Aviation Academy', N'Aviation'),
        (24, N'Azerbaijan State Marine Academy', N'Maritime Studies'),
        (25, N'Odlar Yurdu University', N'Management'),
        (26, N'Baku Eurasian University', N'International Relations'),
        (27, N'Azerbaijan Cooperation University', N'Marketing'),
        (28, N'Azerbaijan Sports Academy', N'Sports Science'),
        (29, N'Azerbaijan University of Architecture and Construction', N'Architecture'),
        (30, N'Azerbaijan State Customs Academy', N'Law'),
        (31, N'Azerbaijan Finance and Economics College', N'Banking'),
        (32, N'Baku Music Academy', N'Music'),
        (33, N'Azerbaijan National Conservatory', N'Arts and Design'),
        (34, N'Azerbaijan State Culture and Arts University', N'Cultural Studies'),
        (35, N'Police Academy of Azerbaijan', N'Public Administration'),
        (36, N'Military Academy of Azerbaijan', N'Military Studies'),
        (37, N'Azerbaijan Diplomatic Academy', N'Diplomacy'),
        (38, N'Azerbaijan Technical College', N'Civil Engineering'),
        (39, N'Baku Business University', N'Business Informatics'),
        (40, N'Ganja Technical College', N'Industrial Engineering'),
        (41, N'Nakhchivan Teachers Institute', N'Teacher Education'),
        (42, N'Azerbaijan State University of Culture', N'Social Sciences'),
        (43, N'Baku Computer Science Institute', N'Data Science'),
        (44, N'Azerbaijan Research University', N'Research Studies'),
        (45, N'Caspian International University', N'Computer Engineering'),
        (46, N'Baku International University', N'International Business'),
        (47, N'Azerbaijan Digital University', N'Digital Technologies'),
        (48, N'Azerbaijan Science University', N'Natural Sciences'),
        (49, N'Baku Innovation University', N'Innovation Management'),
        (50, N'Azerbaijan Modern University', N'Modern Studies');
INSERT INTO #S VALUES
        (1, N'Information Technologies', N'Programming'),
        (2, N'Computer Science', N'Database Systems'),
        (3, N'Engineering', N'Software Engineering'),
        (4, N'Business Administration', N'Business Management'),
        (5, N'Economics', N'Microeconomics'),
        (6, N'Mechanical Engineering', N'Mechanical Design'),
        (7, N'Information Systems', N'Information Systems'),
        (8, N'Finance', N'Financial Accounting'),
        (9, N'Foreign Languages', N'English Language'),
        (10, N'Medicine', N'Human Anatomy'),
        (11, N'Education', N'Teaching Methods'),
        (12, N'Accounting', N'Cost Accounting'),
        (13, N'Philology', N'Linguistics'),
        (14, N'Mathematics', N'Calculus'),
        (15, N'Physics', N'Physics'),
        (16, N'Chemistry', N'Organic Chemistry'),
        (17, N'Biology', N'Genetics'),
        (18, N'Environmental Studies', N'Environmental Science'),
        (19, N'Arts', N'Graphic Design'),
        (20, N'Agriculture', N'Agricultural Economics'),
        (21, N'Tourism', N'Tourism Management'),
        (22, N'Petroleum Engineering', N'Oil and Gas Engineering'),
        (23, N'Aviation', N'Aircraft Systems'),
        (24, N'Maritime Studies', N'Marine Navigation'),
        (25, N'Management', N'Organizational Behavior'),
        (26, N'International Relations', N'International Politics'),
        (27, N'Marketing', N'Digital Marketing'),
        (28, N'Sports Science', N'Sports Management'),
        (29, N'Architecture', N'Architectural Design'),
        (30, N'Law', N'Business Law'),
        (31, N'Banking', N'Banking Systems'),
        (32, N'Music', N'Music Theory'),
        (33, N'Arts and Design', N'Visual Arts'),
        (34, N'Cultural Studies', N'Cultural Heritage'),
        (35, N'Public Administration', N'Public Policy'),
        (36, N'Military Studies', N'Military Strategy'),
        (37, N'Diplomacy', N'International Diplomacy'),
        (38, N'Civil Engineering', N'Construction Technology'),
        (39, N'Business Informatics', N'Business Informatics'),
        (40, N'Industrial Engineering', N'Production Management'),
        (41, N'Teacher Education', N'Educational Psychology'),
        (42, N'Social Sciences', N'Sociology'),
        (43, N'Data Science', N'Data Analytics'),
        (44, N'Research Studies', N'Research Methods'),
        (45, N'Computer Engineering', N'Computer Networks'),
        (46, N'International Business', N'International Trade'),
        (47, N'Digital Technologies', N'Artificial Intelligence'),
        (48, N'Natural Sciences', N'Biotechnology'),
        (49, N'Innovation Management', N'Project Management'),
        (50, N'Modern Studies', N'Digital Transformation');
BEGIN TRY
 SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
 BEGIN TRANSACTION;
 IF EXISTS(SELECT Name FROM #U GROUP BY Name HAVING COUNT(*)>1) THROW 51101,'Duplicate source university name.',1;
 IF EXISTS(SELECT UniversityName,Name FROM #F GROUP BY UniversityName,Name HAVING COUNT(*)>1) THROW 51102,'Duplicate source faculty mapping.',1;
 IF EXISTS(SELECT FacultyName,Name FROM #S GROUP BY FacultyName,Name HAVING COUNT(*)>1) THROW 51103,'Duplicate source subject mapping.',1;
 INSERT dbo.Universities(Name) SELECT s.Name FROM #U s WHERE NOT EXISTS(SELECT 1 FROM dbo.Universities d WITH(UPDLOCK,HOLDLOCK) WHERE d.Name=s.Name);
 IF EXISTS(SELECT 1 FROM #U s LEFT JOIN dbo.Universities d ON d.Name=s.Name GROUP BY s.SourceID HAVING COUNT(d.UniversityID)<>1) THROW 51104,'University name missing or ambiguous.',1;
 INSERT dbo.Faculties(UniversityID,Name) SELECT u.UniversityID,s.Name FROM #F s JOIN dbo.Universities u ON u.Name=s.UniversityName WHERE NOT EXISTS(SELECT 1 FROM dbo.Faculties f WITH(UPDLOCK,HOLDLOCK) WHERE f.UniversityID=u.UniversityID AND f.Name=s.Name);
 IF EXISTS(SELECT 1 FROM #F s JOIN dbo.Universities u ON u.Name=s.UniversityName LEFT JOIN dbo.Faculties f ON f.UniversityID=u.UniversityID AND f.Name=s.Name GROUP BY s.SourceID HAVING COUNT(f.FacultyID)<>1) THROW 51105,'Faculty mapping missing or ambiguous.',1;
 INSERT dbo.Subjects(FacultyID,Name) SELECT f.FacultyID,s.Name FROM #S s JOIN dbo.Faculties f ON f.Name=s.FacultyName WHERE NOT EXISTS(SELECT 1 FROM dbo.Subjects x WITH(UPDLOCK,HOLDLOCK) WHERE x.FacultyID=f.FacultyID AND x.Name=s.Name);
 IF EXISTS(SELECT 1 FROM #S s JOIN dbo.Faculties f ON f.Name=s.FacultyName LEFT JOIN dbo.Subjects x ON x.FacultyID=f.FacultyID AND x.Name=s.Name GROUP BY s.SourceID HAVING COUNT(x.SubjectID)<>1) THROW 51106,'Subject mapping missing or ambiguous.',1;
 COMMIT TRANSACTION;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 THROW;
END CATCH;
GO
SELECT COUNT(*) AS SeedUniversities FROM #U s JOIN dbo.Universities d ON d.Name=s.Name;
SELECT COUNT(*) AS SeedFaculties FROM #F s JOIN dbo.Universities u ON u.Name=s.UniversityName JOIN dbo.Faculties f ON f.UniversityID=u.UniversityID AND f.Name=s.Name;
SELECT COUNT(*) AS SeedSubjects FROM #S s JOIN dbo.Faculties f ON f.Name=s.FacultyName JOIN dbo.Subjects x ON x.FacultyID=f.FacultyID AND x.Name=s.Name;
SELECT u.Name AS UniversityName,f.Name AS FacultyName FROM #F s JOIN dbo.Universities u ON u.Name=s.UniversityName JOIN dbo.Faculties f ON f.UniversityID=u.UniversityID AND f.Name=s.Name ORDER BY s.SourceID;
SELECT f.Name AS FacultyName,x.Name AS SubjectName FROM #S s JOIN dbo.Faculties f ON f.Name=s.FacultyName JOIN dbo.Subjects x ON x.FacultyID=f.FacultyID AND x.Name=s.Name ORDER BY s.SourceID;
