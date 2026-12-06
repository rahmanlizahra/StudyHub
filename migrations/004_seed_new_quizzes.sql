/*
  Adds five 20-question quizzes using the existing StudyHub schema.
  Data-only and idempotent. Set @CreatedByUserID to an existing user before execution.
  Run after migrations/002_seed_academic_data.sql and review before applying.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;
DECLARE @CreatedByUserID INT = 3;
DECLARE @Subjects TABLE (Name NVARCHAR(200) PRIMARY KEY, FacultyName NVARCHAR(200), SubjectID INT NULL);
DECLARE @QuizTitles TABLE (SubjectName NVARCHAR(200) PRIMARY KEY, Title NVARCHAR(250), QuizID INT NULL);
INSERT @Subjects (Name,FacultyName) VALUES
 (N'Programming Fundamentals',N'Information Technologies'),
 (N'Database Management Systems',N'Computer Science'),
 (N'Introduction to IT Security',N'Information Technologies'),
 (N'Human Resource Management',N'Business Administration'),
 (N'Project Management',N'Innovation Management');
INSERT @QuizTitles (SubjectName,Title) VALUES
 (N'Programming Fundamentals',N'Programming Fundamentals Quiz'),
 (N'Database Management Systems',N'Database Management Systems Quiz'),
 (N'Introduction to IT Security',N'Introduction to IT Security Quiz'),
 (N'Human Resource Management',N'Human Resource Management Quiz'),
 (N'Project Management',N'Project Management Quiz');

DECLARE @Q TABLE (SubjectName NVARCHAR(200), N INT, Prompt NVARCHAR(MAX), A NVARCHAR(500), B NVARCHAR(500), C NVARCHAR(500), D NVARCHAR(500), Correct NCHAR(1), PRIMARY KEY(SubjectName,N));
INSERT @Q VALUES
-- Programming Fundamentals (answer positions: A5, B5, C5, D5)
(N'Programming Fundamentals',1,N'Which construct repeats a block while a condition remains true?',N'Literal',N'Constant',N'Comment',N'Loop',N'D'),
(N'Programming Fundamentals',2,N'What is a variable primarily used for?',N'To permanently compile a program',N'To connect to the internet',N'To document source code',N'To store a value that can be referenced by a name',N'D'),
(N'Programming Fundamentals',3,N'In most programming languages, what does an if statement do?',N'Declares a database',N'Repeats code a fixed number of times',N'Runs code conditionally',N'Stops the operating system',N'C'),
(N'Programming Fundamentals',4,N'What is the value of 17 modulo 5?',N'2',N'3',N'5',N'12',N'A'),
(N'Programming Fundamentals',5,N'Which data type is most suitable for storing true or false?',N'String',N'Boolean',N'Array',N'Float',N'B'),
(N'Programming Fundamentals',6,N'What is a function parameter?',N'The result returned after a function ends',N'A syntax error in a function',N'A named input a function can receive',N'A loop counter only',N'C'),
(N'Programming Fundamentals',7,N'What does an array commonly provide?',N'An ordered collection of values accessed by position',N'A way to encrypt a file',N'A graphical user interface',N'A compiled executable',N'A'),
(N'Programming Fundamentals',8,N'What is the purpose of a return statement in a function?',N'To repeat the current line',N'To declare a class',N'To print every variable',N'To send a result back to the caller',N'D'),
(N'Programming Fundamentals',9,N'Which expression checks whether x is equal to 10 in many languages?',N'x = 10',N'x == 10',N'x := 10',N'x + 10',N'B'),
(N'Programming Fundamentals',10,N'What is debugging?',N'Adding comments to every line',N'Translating code into another language',N'Finding and correcting defects in a program',N'Increasing screen resolution',N'C'),
(N'Programming Fundamentals',11,N'What is the output type of a comparison such as 4 > 2?',N'Boolean',N'Integer array',N'Function',N'Character',N'A'),
(N'Programming Fundamentals',12,N'Which best describes a syntax error?',N'A program that uses too much memory',N'An incorrect result despite valid code',N'A slow network connection',N'Code that violates language grammar',N'D'),
(N'Programming Fundamentals',13,N'Why is meaningful variable naming useful?',N'It guarantees the program has no bugs',N'It improves code readability and maintenance',N'It makes every algorithm faster',N'It removes the need for testing',N'B'),
(N'Programming Fundamentals',14,N'What does a while loop usually do?',N'Executes its body as long as its condition is true',N'Executes its body exactly once',N'Deletes a variable after use',N'Sorts a list automatically',N'A'),
(N'Programming Fundamentals',15,N'In zero-based indexing, what is the index of the first element?',N'1',N'-1',N'0',N'The array length',N'C'),
(N'Programming Fundamentals',16,N'What does a compiler generally do?',N'Runs a web browser',N'Converts source code into another form such as machine code',N'Writes requirements for the programmer',N'Backs up a database',N'B'),
(N'Programming Fundamentals',17,N'Which value is commonly used to represent the absence of a meaningful object value?',N'null',N'true',N'Infinity',N'0.5',N'A'),
(N'Programming Fundamentals',18,N'What is an algorithm?',N'A programming language keyword',N'A physical computer component',N'A type of variable',N'A finite sequence of steps for solving a problem',N'D'),
(N'Programming Fundamentals',19,N'What does concatenating two strings usually mean?',N'Comparing their lengths',N'Joining them end to end',N'Converting both to numbers',N'Reversing each character',N'B'),
(N'Programming Fundamentals',20,N'What is a common benefit of breaking a program into functions?',N'It eliminates all input validation',N'It guarantees constant runtime',N'It supports reuse and separates responsibilities',N'It avoids naming variables',N'C'),
-- Database Management Systems (answer positions: A5, B5, C5, D5)
(N'Database Management Systems',1,N'What is the main purpose of a primary key?',N'To uniquely identify each row in a table',N'To encrypt every column',N'To sort rows alphabetically',N'To allow duplicate records',N'A'),
(N'Database Management Systems',2,N'What does a foreign key typically represent?',N'A password for database access',N'A reference to a key in another or the same table',N'A column that must contain text',N'A backup copy of a table',N'B'),
(N'Database Management Systems',3,N'Which SQL command retrieves data from a table?',N'UPDATE',N'CREATE',N'SELECT',N'DROP',N'C'),
(N'Database Management Systems',4,N'What is a relational database relation commonly represented as?',N'A network packet',N'A stored procedure',N'A user account',N'A table',N'D'),
(N'Database Management Systems',5,N'What does normalization primarily help reduce?',N'Redundant data and update anomalies',N'Number of database users',N'Need for query languages',N'Security permissions',N'A'),
(N'Database Management Systems',6,N'Which clause filters rows before grouping in a SELECT query?',N'ORDER BY',N'WHERE',N'HAVING',N'UNION',N'B'),
(N'Database Management Systems',7,N'What is the purpose of an index?',N'To enforce user authentication',N'To store transaction logs only',N'To speed up selected data lookups, with storage and write costs',N'To guarantee every query is fast',N'C'),
(N'Database Management Systems',8,N'Which ACID property means a transaction is all-or-nothing?',N'Consistency',N'Isolation',N'Durability',N'Atomicity',N'D'),
(N'Database Management Systems',9,N'What does a LEFT JOIN return?',N'Only matching rows from both tables',N'All left-table rows and matching right-table rows when available',N'Only rows without matches',N'All rows from the right table only',N'B'),
(N'Database Management Systems',10,N'Which SQL constraint prevents a column from containing NULL values?',N'UNIQUE',N'CHECK',N'NOT NULL',N'DEFAULT',N'C'),
(N'Database Management Systems',11,N'What is a database transaction?',N'A logical unit of work that may contain several operations',N'A column naming convention',N'A user interface form',N'A file compression format',N'A'),
(N'Database Management Systems',12,N'Which SQL statement changes existing rows?',N'INSERT',N'ALTER',N'DELETE',N'UPDATE',N'D'),
(N'Database Management Systems',13,N'What does GROUP BY generally do?',N'Removes every duplicate table',N'Groups rows so aggregate calculations can be made per group',N'Creates a database user',N'Orders columns by data type',N'B'),
(N'Database Management Systems',14,N'What is a candidate key?',N'Any column containing duplicate values',N'A key used only to encrypt data',N'A minimal attribute set that uniquely identifies a row',N'A foreign key that permits NULL',N'C'),
(N'Database Management Systems',15,N'What does the SQL COUNT(*) aggregate count?',N'Rows in the result group',N'Only non-NULL values of one chosen column',N'Distinct tables',N'Characters in the query',N'A'),
(N'Database Management Systems',16,N'Why are parameterized queries recommended?',N'They make all queries return more rows',N'They remove the need for database permissions',N'They automatically normalize tables',N'They help separate data from SQL code and prevent injection',N'D'),
(N'Database Management Systems',17,N'Which normal form requires each field to hold an atomic value and no repeating groups?',N'Third normal form',N'First normal form',N'Boyce-Codd normal form',N'Fourth normal form',N'B'),
(N'Database Management Systems',18,N'What is a view in a relational database?',N'A physical copy of every database file',N'A type of network connection',N'A virtual table defined by a query',N'A transaction isolation level',N'C'),
(N'Database Management Systems',19,N'What is a likely effect of a database COMMIT?',N'It makes the transaction changes permanent',N'It reverses all transaction changes',N'It creates a new database server',N'It removes every index',N'A'),
(N'Database Management Systems',20,N'Which operation combines rows from tables using a related-column condition?',N'CHECK',N'GRANT',N'ROLLBACK',N'JOIN',N'D'),
-- Introduction to IT Security (answer positions: A5, B5, C5, D5)
(N'Introduction to IT Security',1,N'What does the confidentiality goal of information security protect?',N'Information from unauthorized disclosure',N'Systems from every possible failure',N'Data from all modification, including authorized changes',N'Only public websites',N'A'),
(N'Introduction to IT Security',2,N'Which is an example of multi-factor authentication?',N'Using the same password twice',N'Password plus a one-time code from an authenticator app',N'Using a longer username',N'Changing a browser theme',N'B'),
(N'Introduction to IT Security',3,N'What is phishing?',N'A method for compressing files',N'A secure way to share passwords',N'A deceptive attempt to obtain sensitive information',N'A routine software update',N'C'),
(N'Introduction to IT Security',4,N'Why should software security updates be installed?',N'To make passwords unnecessary',N'To disable backups',N'To guarantee no future attacks',N'To fix known vulnerabilities and other defects',N'D'),
(N'Introduction to IT Security',5,N'What does encryption do to data?',N'Converts it into a form intended to be unreadable without the needed key',N'Always deletes it after reading',N'Automatically verifies the sender identity',N'Ensures the data is accurate',N'A'),
(N'Introduction to IT Security',6,N'What is the principle of least privilege?',N'Give every employee administrator rights',N'Grant only access needed for assigned duties',N'Use one shared account for a team',N'Disable access reviews',N'B'),
(N'Introduction to IT Security',7,N'Which password is generally strongest?',N'password2026',N'A short word with a symbol appended',N'A long unique passphrase not reused elsewhere',N'The user name with the current year',N'C'),
(N'Introduction to IT Security',8,N'What is malware?',N'A hardware firewall',N'A security policy document',N'A type of backup schedule',N'Software designed to harm, disrupt, or gain unauthorized access',N'D'),
(N'Introduction to IT Security',9,N'What is the purpose of a firewall?',N'To filter network traffic according to rules',N'To guarantee that users never click malicious links',N'To create password hashes only',N'To replace operating system updates',N'A'),
(N'Introduction to IT Security',10,N'Why are backups important for security and resilience?',N'They prevent all unauthorized access',N'They help restore data after loss, damage, or some attacks',N'They make encryption obsolete',N'They prove an email is genuine',N'B'),
(N'Introduction to IT Security',11,N'What is social engineering?',N'A technique for improving network bandwidth',N'A form of database normalization',N'Manipulating people into revealing information or taking unsafe actions',N'A method of securely deleting files',N'C'),
(N'Introduction to IT Security',12,N'What is a vulnerability?',N'A verified backup',N'A user permission',N'A security awareness course',N'A weakness that could be exploited',N'D'),
(N'Introduction to IT Security',13,N'Which action is safest when an unexpected email asks you to sign in through a link?',N'Open the known official site directly instead of following the link',N'Reply with your password to confirm identity',N'Forward it to all colleagues',N'Disable multi-factor authentication',N'A'),
(N'Introduction to IT Security',14,N'What does integrity mean in the security triad?',N'That data is always publicly available',N'That information remains accurate and is changed only appropriately',N'That every user has equal access',N'That systems never need maintenance',N'B'),
(N'Introduction to IT Security',15,N'What is a common purpose of hashing a password?',N'To make the original password easier to retrieve',N'To transmit the password in plain text',N'To store a one-way derived value for verification',N'To share it across user accounts',N'C'),
(N'Introduction to IT Security',16,N'What should a user do after discovering a work device may be infected?',N'Ignore it if it still starts',N'Install software from an unknown pop-up',N'Delete security logs',N'Follow incident reporting procedures promptly',N'D'),
(N'Introduction to IT Security',17,N'What is ransomware?',N'Malware that commonly encrypts or blocks access to data and demands payment',N'A tool for routine file indexing',N'A secure messaging protocol',N'A method of access control',N'A'),
(N'Introduction to IT Security',18,N'Why should public Wi-Fi be treated cautiously?',N'It automatically deletes browser history',N'An untrusted network may expose users to interception or impersonation risks',N'It always disables device encryption',N'It makes every website malicious',N'B'),
(N'Introduction to IT Security',19,N'What is an access control list used for?',N'To measure network speed',N'To recover deleted files',N'To specify which identities may access a resource',N'To generate encryption keys from usernames',N'C'),
(N'Introduction to IT Security',20,N'Which practice best supports secure handling of sensitive data?',N'Keep it indefinitely for convenience',N'Send it to personal email',N'Place it in a publicly shared folder',N'Collect and retain only what is needed, with appropriate protections',N'D'),
-- Human Resource Management (answer positions: A5, B5, C5, D5)
(N'Human Resource Management',1,N'What is a central purpose of human resource management?',N'To focus only on payroll calculations',N'To replace all line managers',N'To support effective employment practices and organizational goals',N'To remove the need for workforce planning',N'C'),
(N'Human Resource Management',2,N'What does job analysis examine?',N'An employee personal social media',N'The design of a product package',N'The company share price',N'The duties, responsibilities, and requirements of a role',N'D'),
(N'Human Resource Management',3,N'What is onboarding intended to help a new employee do?',N'Negotiate a merger',N'Conduct an annual audit',N'Understand the role, workplace, and relevant processes',N'Replace the recruitment process',N'C'),
(N'Human Resource Management',4,N'Which is a structured selection method?',N'Choosing a candidate based only on friendship',N'Using different unrelated questions for every applicant',N'Ignoring job requirements',N'Asking candidates consistent job-related interview questions',N'D'),
(N'Human Resource Management',5,N'What is the purpose of performance appraisal?',N'To assess work against expectations and support feedback or development',N'To guarantee a promotion',N'To replace day-to-day communication',N'To measure only employee popularity',N'A'),
(N'Human Resource Management',6,N'What is the primary purpose of training needs analysis?',N'To decide salaries without role information',N'To identify gaps between required and current capabilities',N'To reduce all employee responsibilities',N'To select office furniture',N'B'),
(N'Human Resource Management',7,N'What is employee turnover?',N'The number of products made per hour',N'The rate at which employees leave and are replaced over a period',N'The time taken to onboard one employee',N'The percentage of customers who renew',N'B'),
(N'Human Resource Management',8,N'Why should compensation be evaluated for internal equity?',N'To make every employee earn the same amount',N'To remove performance criteria',N'To check that pay relationships are fair across comparable roles',N'To avoid communicating pay policies',N'C'),
(N'Human Resource Management',9,N'What does workforce planning help an organization determine?',N'Future staffing needs and how to meet them',N'How to eliminate all job descriptions',N'Which customers should receive discounts',N'How to avoid measuring skills',N'A'),
(N'Human Resource Management',10,N'Which is an example of a non-financial reward?',N'Annual salary',N'Commission payment',N'Performance bonus',N'Recognition and opportunities for development',N'D'),
(N'Human Resource Management',11,N'What is a key purpose of employee engagement efforts?',N'To encourage commitment and meaningful involvement at work',N'To prevent employees from giving feedback',N'To replace workplace safety practices',N'To guarantee identical career paths',N'A'),
(N'Human Resource Management',12,N'Why is consistent documentation useful in a disciplinary process?',N'To publish private employee information',N'To support fairness, reliable decisions, and an accurate record',N'To replace the chance to respond',N'To ensure dismissal in every case',N'B'),
(N'Human Resource Management',13,N'What is succession planning?',N'A process for identifying and preparing people for critical future roles',N'A method of calculating annual leave only',N'A replacement for recruitment advertising',N'A process for closing a department',N'A'),
(N'Human Resource Management',14,N'Which approach can help reduce bias in recruitment?',N'Relying on first impressions alone',N'Changing criteria after reviewing applications',N'Using consistent, job-related criteria and structured evaluation',N'Considering protected characteristics unrelated to the role',N'C'),
(N'Human Resource Management',15,N'What is an exit interview commonly used for?',N'To require the employee to disclose private passwords',N'To gather feedback about the employee experience and reasons for leaving',N'To negotiate the organization budget',N'To guarantee the employee will return',N'B'),
(N'Human Resource Management',16,N'What is a competency framework?',N'A list of company holidays',N'A system for tracking office keys',N'A fixed salary table only',N'A set of behaviors or skills linked to effective performance in roles',N'D'),
(N'Human Resource Management',17,N'Why should HR protect employee records?',N'To respect privacy and meet applicable organizational and legal duties',N'To make records available to every employee',N'To prevent employees from accessing their own information',N'To avoid correcting inaccurate data',N'A'),
(N'Human Resource Management',18,N'What is mediation in workplace conflict?',N'A disciplinary outcome imposed without discussion',N'A facilitated process that helps parties work toward an agreement',N'A compensation calculation method',N'A recruitment screening test',N'B'),
(N'Human Resource Management',19,N'What does a realistic job preview provide?',N'An exaggerated promise of promotion',N'A list of unrelated company products',N'Balanced information about a role and its working conditions',N'A guarantee that every applicant will be hired',N'C'),
(N'Human Resource Management',20,N'Which measure is most useful for evaluating training transfer?',N'Whether participants liked the room',N'The number of slides in the course',N'How early the course began',N'Whether learners apply relevant skills in their work',N'D'),
-- Project Management (answer positions: A5, B5, C5, D5)
(N'Project Management',1,N'What distinguishes a project from ongoing operations?',N'Operations always have a fixed end date',N'A project has no objective',N'A project is temporary and creates a unique product, service, or result',N'A project never uses resources',N'C'),
(N'Project Management',2,N'What is a project scope statement used to clarify?',N'Employee payroll tax rates',N'The market price after launch',N'The organization chart of every supplier',N'The work and deliverables included in the project',N'D'),
(N'Project Management',3,N'What does a project milestone represent?',N'A recurring daily task',N'A detailed cost category',N'A significant point or event in the project schedule',N'A type of project risk response',N'C'),
(N'Project Management',4,N'What is a stakeholder?',N'Only the project manager',N'Only a person who funds the work',N'Only a member of the delivery team',N'A person or organization that can affect, be affected by, or perceive itself affected by the project',N'D'),
(N'Project Management',5,N'What does a work breakdown structure organize?',N'The total project scope into manageable components',N'Employee performance reviews',N'Only the project risks',N'The organization annual financial statements',N'A'),
(N'Project Management',6,N'What is the critical path in a project schedule?',N'The path with the fewest activities',N'The longest-duration sequence of dependent activities that determines the earliest finish',N'A list of optional tasks',N'The path with the largest budget only',N'B'),
(N'Project Management',7,N'What is a project risk?',N'A certain event that has already occurred',N'An uncertain event or condition that could affect objectives',N'A completed deliverable',N'A routine meeting',N'B'),
(N'Project Management',8,N'What does a change control process help a team do?',N'Accept every requested change immediately',N'Prevent all stakeholder communication',N'Evaluate and decide on proposed changes in a controlled way',N'Remove the approved baseline without review',N'C'),
(N'Project Management',9,N'What is a project baseline?',N'An approved reference used to compare actual project performance',N'A list of possible future products',N'A daily team chat',N'A supplier invoice',N'A'),
(N'Project Management',10,N'Which is an example of a project constraint?',N'A stakeholder email',N'A team celebration',N'A completed task',N'A fixed deadline or budget limit',N'D'),
(N'Project Management',11,N'What is the purpose of a project charter?',N'Formally authorize the project and establish high-level direction',N'Describe every detailed test case',N'Replace the project schedule',N'Record only past expenses',N'A'),
(N'Project Management',12,N'What is a project dependency?',N'A preference for a particular reporting style',N'A relationship in which one activity or deliverable relies on another',N'A list of stakeholders only',N'A method for estimating staff salaries',N'B'),
(N'Project Management',13,N'What does a RACI matrix clarify?',N'Risk probability calculations',N'Who is Responsible, Accountable, Consulted, and Informed for work',N'Revenue forecasts by month',N'How source code is compiled',N'B'),
(N'Project Management',14,N'What is a lessons-learned review intended to capture?',N'Only individual performance ratings',N'Unapproved changes to project scope',N'Insights that can improve current or future work',N'Only final invoice amounts',N'C'),
(N'Project Management',15,N'In agile project management, what is an iteration?',N'A time-boxed period in which a team completes and reviews a set of work',N'A permanent change to the project charter',N'A type of procurement contract',N'A project closure document',N'A'),
(N'Project Management',16,N'Why is stakeholder communication planning important?',N'To send every stakeholder every message',N'To prevent stakeholders from asking questions',N'To replace status tracking',N'To provide relevant information to the right people at suitable times',N'D'),
(N'Project Management',17,N'What is a project deliverable?',N'A measurable output or result produced by project work',N'A meeting invitation',N'A risk that has not been assessed',N'A role in the organization chart',N'A'),
(N'Project Management',18,N'What does a contingency reserve address?',N'Known work that is fully completed',N'Identified risks for which responses may be needed',N'Unrelated department expenses',N'Guaranteed profit',N'B'),
(N'Project Management',19,N'What is the purpose of project monitoring and control?',N'To avoid comparing progress with plans',N'To approve scope changes after delivery only',N'To track performance and take corrective action when needed',N'To remove the need for communication',N'C'),
(N'Project Management',20,N'When is a project generally considered closed?',N'When the first task begins',N'When the budget is first estimated',N'When the project manager changes',N'When work and acceptance requirements are completed and closure is authorized',N'D');

IF (SELECT COUNT(*) FROM @Q)<>100 OR EXISTS (SELECT SubjectName FROM @Q GROUP BY SubjectName HAVING COUNT(*)<>20)
  THROW 51200,'The seed must contain exactly 20 questions per new quiz.',1;
IF EXISTS (SELECT 1 FROM @Q WHERE Correct NOT IN (N'A',N'B',N'C',N'D') OR A=B OR A=C OR A=D OR B=C OR B=D OR C=D)
  THROW 51201,'Invalid answer key or repeated options in seed data.',1;

BEGIN TRY
  SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
  BEGIN TRANSACTION;
  IF @CreatedByUserID IS NULL OR NOT EXISTS(SELECT 1 FROM dbo.Users WHERE UserID=@CreatedByUserID)
    THROW 51202,'Set @CreatedByUserID to an existing user before running this seed.',1;

  DECLARE @SubjectName NVARCHAR(200), @FacultyName NVARCHAR(200), @FacultyID INT, @SubjectID INT;
  DECLARE subject_cursor CURSOR LOCAL FAST_FORWARD FOR SELECT Name,FacultyName FROM @Subjects;
  OPEN subject_cursor;
  FETCH NEXT FROM subject_cursor INTO @SubjectName,@FacultyName;
  WHILE @@FETCH_STATUS=0
  BEGIN
    SELECT @SubjectID=MIN(SubjectID) FROM dbo.Subjects WHERE Name=@SubjectName;
    IF (SELECT COUNT(*) FROM dbo.Subjects WHERE Name=@SubjectName)>1
      THROW 51203,'A requested subject name is ambiguous; resolve duplicates before seeding.',1;
    IF @SubjectID IS NULL
    BEGIN
      SELECT @FacultyID=MIN(FacultyID) FROM dbo.Faculties WHERE Name=@FacultyName;
      IF (SELECT COUNT(*) FROM dbo.Faculties WHERE Name=@FacultyName)<>1
        THROW 51204,'The expected faculty is missing or ambiguous; resolve academic data before seeding.',1;
      INSERT dbo.Subjects(FacultyID,Name) VALUES(@FacultyID,@SubjectName);
      SET @SubjectID=CONVERT(INT,SCOPE_IDENTITY());
    END;
    UPDATE @Subjects SET SubjectID=@SubjectID WHERE Name=@SubjectName;
    SET @SubjectID=NULL; SET @FacultyID=NULL;
    FETCH NEXT FROM subject_cursor INTO @SubjectName,@FacultyName;
  END;
  CLOSE subject_cursor; DEALLOCATE subject_cursor;

  IF EXISTS (SELECT 1 FROM @Subjects s JOIN dbo.Quizzes q ON q.Title=(SELECT qt.Title FROM @QuizTitles qt WHERE qt.SubjectName=s.Name) WHERE q.SubjectID<>s.SubjectID)
    THROW 51205,'A requested quiz title already exists under another subject.',1;
  UPDATE qt SET QuizID=q.QuizID
    FROM @QuizTitles qt JOIN @Subjects s ON s.Name=qt.SubjectName
    JOIN dbo.Quizzes q ON q.SubjectID=s.SubjectID AND q.Title=qt.Title;
  IF EXISTS (SELECT qt.Title FROM @QuizTitles qt JOIN @Subjects s ON s.Name=qt.SubjectName JOIN dbo.Quizzes q ON q.SubjectID=s.SubjectID AND q.Title=qt.Title GROUP BY qt.Title HAVING COUNT(*)>1)
    THROW 51206,'A requested quiz already has duplicate rows; resolve them before seeding.',1;
  INSERT dbo.Quizzes(SubjectID,CreatedBy,Title)
    SELECT s.SubjectID,@CreatedByUserID,qt.Title FROM @QuizTitles qt JOIN @Subjects s ON s.Name=qt.SubjectName WHERE qt.QuizID IS NULL;
  UPDATE qt SET QuizID=q.QuizID FROM @QuizTitles qt JOIN @Subjects s ON s.Name=qt.SubjectName JOIN dbo.Quizzes q ON q.SubjectID=s.SubjectID AND q.Title=qt.Title;

  IF EXISTS (
    SELECT 1 FROM @Q expected JOIN @QuizTitles qt ON qt.SubjectName=expected.SubjectName
    JOIN dbo.Questions existing ON existing.QuizID=qt.QuizID AND existing.QuestionText=expected.Prompt
    WHERE existing.OptionA<>expected.A OR existing.OptionB<>expected.B OR existing.OptionC<>expected.C OR existing.OptionD<>expected.D OR existing.CorrectAnswer<>expected.Correct
  ) THROW 51207,'Existing question text has conflicting options or answer key.',1;
  INSERT dbo.Questions(QuizID,QuestionText,OptionA,OptionB,OptionC,OptionD,CorrectAnswer)
    SELECT qt.QuizID,q.Prompt,q.A,q.B,q.C,q.D,q.Correct FROM @Q q JOIN @QuizTitles qt ON qt.SubjectName=q.SubjectName
    WHERE NOT EXISTS(SELECT 1 FROM dbo.Questions x WHERE x.QuizID=qt.QuizID AND x.QuestionText=q.Prompt);
  IF EXISTS (SELECT 1 FROM @QuizTitles qt WHERE (SELECT COUNT(*) FROM dbo.Questions q WHERE q.QuizID=qt.QuizID)<>20)
    THROW 51208,'A seeded quiz does not contain exactly 20 questions; inspect existing content.',1;
  COMMIT TRANSACTION;
END TRY
BEGIN CATCH
  IF CURSOR_STATUS('local','subject_cursor')>=0 CLOSE subject_cursor;
  IF CURSOR_STATUS('local','subject_cursor')>-3 DEALLOCATE subject_cursor;
  IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
  THROW;
END CATCH;
GO
