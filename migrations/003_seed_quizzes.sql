/*
  Seed the two supplied quizzes into the existing StudyHub tables.
  Review and set @CreatedByUserID to an existing authoring account before running.
  This script is idempotent and does not create or alter database objects.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @CreatedByUserID INT = 3; -- Required: set to an existing Users.UserID.
DECLARE @MathematicsFacultyID INT;
DECLARE @CalculusSubjectID INT;
DECLARE @StatisticsSubjectID INT;
DECLARE @CalculusQuizID INT;
DECLARE @StatisticsQuizID INT;

BEGIN TRY
  BEGIN TRANSACTION;

  IF @CreatedByUserID IS NULL OR NOT EXISTS (SELECT 1 FROM dbo.Users WHERE UserID=@CreatedByUserID)
    THROW 51000, 'Set @CreatedByUserID to an existing user before running this seed.', 1;

  SELECT @MathematicsFacultyID = MIN(FacultyID)
  FROM dbo.Faculties
  WHERE Name=N'Mathematics'
  HAVING COUNT(*)=1;
  IF @MathematicsFacultyID IS NULL
    THROW 51001, 'Expected exactly one Mathematics faculty to associate the Statistics subject.', 1;

  SELECT @CalculusSubjectID = MIN(SubjectID) FROM dbo.Subjects WHERE Name=N'Calculus';
  IF @CalculusSubjectID IS NULL OR (SELECT COUNT(*) FROM dbo.Subjects WHERE Name=N'Calculus')<>1
    THROW 51002, 'The Calculus subject must exist before seeding quizzes.', 1;

  SELECT @StatisticsSubjectID = MIN(SubjectID) FROM dbo.Subjects WHERE Name=N'Statistics';
  IF @StatisticsSubjectID IS NULL
  BEGIN
    INSERT dbo.Subjects (FacultyID, Name) VALUES (@MathematicsFacultyID, N'Statistics');
    SET @StatisticsSubjectID = CONVERT(INT, SCOPE_IDENTITY());
  END;
  IF (SELECT COUNT(*) FROM dbo.Subjects WHERE Name=N'Statistics') <> 1
    THROW 51003, 'Statistics subject name is ambiguous; resolve duplicates before seeding.', 1;
  IF NOT EXISTS (SELECT 1 FROM dbo.Subjects WHERE SubjectID=@StatisticsSubjectID AND FacultyID=@MathematicsFacultyID)
    THROW 51009, 'The existing Statistics subject must belong to the Mathematics faculty.', 1;

  SELECT @CalculusQuizID = MIN(QuizID) FROM dbo.Quizzes WHERE Title=N'Calculus Quiz' AND SubjectID=@CalculusSubjectID;
  IF @CalculusQuizID IS NULL
  BEGIN
    INSERT dbo.Quizzes (SubjectID, CreatedBy, Title) VALUES (@CalculusSubjectID, @CreatedByUserID, N'Calculus Quiz');
    SET @CalculusQuizID = CONVERT(INT, SCOPE_IDENTITY());
  END;
  IF (SELECT COUNT(*) FROM dbo.Quizzes WHERE Title=N'Calculus Quiz' AND SubjectID=@CalculusSubjectID) <> 1
    THROW 51004, 'Calculus Quiz has duplicate rows; resolve them before seeding.', 1;
  IF EXISTS (SELECT 1 FROM dbo.Quizzes WHERE Title=N'Calculus Quiz' AND SubjectID<>@CalculusSubjectID)
    THROW 51010, 'Calculus Quiz already exists under a different subject.', 1;

  SELECT @StatisticsQuizID = MIN(QuizID) FROM dbo.Quizzes WHERE Title=N'Statistics Quiz' AND SubjectID=@StatisticsSubjectID;
  IF @StatisticsQuizID IS NULL
  BEGIN
    INSERT dbo.Quizzes (SubjectID, CreatedBy, Title) VALUES (@StatisticsSubjectID, @CreatedByUserID, N'Statistics Quiz');
    SET @StatisticsQuizID = CONVERT(INT, SCOPE_IDENTITY());
  END;
  IF (SELECT COUNT(*) FROM dbo.Quizzes WHERE Title=N'Statistics Quiz' AND SubjectID=@StatisticsSubjectID) <> 1
    THROW 51005, 'Statistics Quiz has duplicate rows; resolve them before seeding.', 1;
  IF EXISTS (SELECT 1 FROM dbo.Quizzes WHERE Title=N'Statistics Quiz' AND SubjectID<>@StatisticsSubjectID)
    THROW 51011, 'Statistics Quiz already exists under a different subject.', 1;

  DECLARE @QuizQuestions TABLE (
    QuizTitle NVARCHAR(250) NOT NULL, QuestionNo INT NOT NULL, QuestionText NVARCHAR(MAX) NOT NULL,
    OptionA NVARCHAR(500) NOT NULL, OptionB NVARCHAR(500) NOT NULL,
    OptionC NVARCHAR(500) NOT NULL, OptionD NVARCHAR(500) NOT NULL,
    CorrectAnswer NCHAR(1) NOT NULL,
    PRIMARY KEY (QuizTitle, QuestionNo)
  );

  INSERT @QuizQuestions VALUES
  (N'Calculus Quiz',1,N'Find the derivative of f(x) = x³ + 5x² − 2x + 7.',N'3x² + 10x − 2',N'3x² + 5x − 2',N'x² + 10x − 2',N'3x³ + 10x² − 2',N'A'),
  (N'Calculus Quiz',2,N'Evaluate ∫(6x² + 4x) dx.',N'2x³ + 2x² + C',N'6x³ + 4x² + C',N'2x³ + 4x² + C',N'3x² + 2x + C',N'A'),
  (N'Calculus Quiz',3,N'What is lim(x→2) (x² + 3x − 2)?',N'6',N'8',N'10',N'12',N'B'),
  (N'Calculus Quiz',4,N'If y = sin(x), what is dy/dx?',N'−sin(x)',N'cos(x)',N'tan(x)',N'−cos(x)',N'B'),
  (N'Calculus Quiz',5,N'Find the critical points of f(x) = x² − 4x + 3.',N'x = 1',N'x = 2',N'x = 4',N'x = −2',N'B'),
  (N'Calculus Quiz',6,N'Evaluate ∫₀² x dx.',N'1',N'2',N'3',N'4',N'B'),
  (N'Calculus Quiz',7,N'If f(x) = eˣ, what is f′(x)?',N'xeˣ',N'eˣ',N'eˣ⁻¹',N'ln(x)',N'B'),
  (N'Calculus Quiz',8,N'Using the product rule, differentiate f(x) = x² sin(x).',N'2x sin(x) + x² cos(x)',N'2x cos(x) + x² sin(x)',N'x² cos(x)',N'2x sin(x)',N'A'),
  (N'Calculus Quiz',9,N'What is the derivative of ln(x)?',N'x',N'1/x',N'ln(x)',N'eˣ',N'B'),
  (N'Calculus Quiz',10,N'Find the second derivative of f(x) = x⁴ − 3x² + 2.',N'4x³ − 6x',N'12x² − 6',N'12x − 6',N'4x² − 6',N'B'),
  (N'Statistics Quiz',1,N'What is the mean of the following data set: 4, 6, 8, 10, 12?',N'7',N'8',N'9',N'10',N'B'),
  (N'Statistics Quiz',2,N'Which measure of central tendency is the middle value when a data set is arranged in ascending or descending order?',N'Mean',N'Mode',N'Median',N'Range',N'C'),
  (N'Statistics Quiz',3,N'A population has a standard deviation of 5. What is its variance?',N'10',N'20',N'25',N'50',N'C'),
  (N'Statistics Quiz',4,N'If P(A) = 0.4 and P(B) = 0.3, and A and B are mutually exclusive, what is P(A ∪ B)?',N'0.1',N'0.7',N'0.12',N'1.0',N'B'),
  (N'Statistics Quiz',5,N'A sample contains 20 observations, with a sample mean of 15. What is the sum of all observations?',N'35',N'200',N'300',N'400',N'C'),
  (N'Statistics Quiz',6,N'Which sampling method gives every member of a population an equal chance of being selected?',N'Convenience sampling',N'Simple random sampling',N'Quota sampling',N'Judgment sampling',N'B'),
  (N'Statistics Quiz',7,N'What does a correlation coefficient of r = -0.9 indicate?',N'Strong positive linear relationship',N'Weak negative linear relationship',N'Strong negative linear relationship',N'No linear relationship',N'C'),
  (N'Statistics Quiz',8,N'If a data set has a range of 42 and its minimum value is 18, what is its maximum value?',N'24',N'50',N'60',N'72',N'C'),
  (N'Statistics Quiz',9,N'For a normally distributed variable, approximately what percentage of observations lie within one standard deviation of the mean?',N'50%',N'68%',N'95%',N'99.7%',N'B'),
  (N'Statistics Quiz',10,N'A fair six-sided die is rolled once. What is the probability of obtaining an even number?',N'1/6',N'1/3',N'1/2',N'2/3',N'C');

  IF (SELECT COUNT(*) FROM @QuizQuestions WHERE QuizTitle=N'Calculus Quiz')<>10 OR
     (SELECT COUNT(*) FROM @QuizQuestions WHERE QuizTitle=N'Statistics Quiz')<>10
    THROW 51006, 'Quiz seed must contain exactly ten questions for each quiz.', 1;

  IF EXISTS (
    SELECT 1
    FROM @QuizQuestions expected
    JOIN dbo.Questions existing
      ON existing.QuizID=CASE expected.QuizTitle WHEN N'Calculus Quiz' THEN @CalculusQuizID ELSE @StatisticsQuizID END
     AND existing.QuestionText=expected.QuestionText
    WHERE existing.OptionA<>expected.OptionA OR existing.OptionB<>expected.OptionB
       OR existing.OptionC<>expected.OptionC OR existing.OptionD<>expected.OptionD
       OR existing.CorrectAnswer<>expected.CorrectAnswer
  )
    THROW 51008, 'Existing quiz content conflicts with the supplied questions or answer keys.', 1;

  INSERT dbo.Questions (QuizID, QuestionText, OptionA, OptionB, OptionC, OptionD, CorrectAnswer)
  SELECT CASE q.QuizTitle WHEN N'Calculus Quiz' THEN @CalculusQuizID ELSE @StatisticsQuizID END,
    q.QuestionText,q.OptionA,q.OptionB,q.OptionC,q.OptionD,q.CorrectAnswer
  FROM @QuizQuestions q
  WHERE NOT EXISTS (
    SELECT 1 FROM dbo.Questions existing
    WHERE existing.QuizID=CASE q.QuizTitle WHEN N'Calculus Quiz' THEN @CalculusQuizID ELSE @StatisticsQuizID END
      AND existing.QuestionText=q.QuestionText
  );

  IF (SELECT COUNT(*) FROM dbo.Questions WHERE QuizID=@CalculusQuizID)<>10 OR
     (SELECT COUNT(*) FROM dbo.Questions WHERE QuizID=@StatisticsQuizID)<>10
    THROW 51007, 'Existing quiz question rows do not match the expected ten questions; inspect before retrying.', 1;

  COMMIT TRANSACTION;
END TRY
BEGIN CATCH
  IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
  THROW;
END CATCH;
GO
