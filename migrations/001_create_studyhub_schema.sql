/*
  StudyHub initial schema migration (SQL Server)
  Review before execution. Target database must already exist as StudyHub.
  This script creates schema objects only; it contains no sample data.

  Users may update or delete their own Votes using ordinary UPDATE/DELETE.
*/
USE [StudyHub];
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
GO

IF DB_NAME() <> N'StudyHub'
    THROW 51000, 'Run this migration only in the existing StudyHub database.', 1;
GO

IF EXISTS (SELECT 1 FROM sys.tables WHERE is_ms_shipped = 0)
    THROW 51001, 'StudyHub already contains user tables; review and reconcile before applying this initial migration.', 1;
GO

BEGIN TRY
    BEGIN TRANSACTION;

    CREATE TABLE dbo.Universities (
        UniversityID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Universities PRIMARY KEY,
        Name NVARCHAR(200) NOT NULL
    );

    CREATE TABLE dbo.Faculties (
        FacultyID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Faculties PRIMARY KEY,
        UniversityID INT NOT NULL,
        Name NVARCHAR(200) NOT NULL,
        CONSTRAINT UQ_Faculties_University_Faculty UNIQUE (UniversityID, FacultyID),
        CONSTRAINT FK_Faculties_Universities FOREIGN KEY (UniversityID)
            REFERENCES dbo.Universities(UniversityID) ON DELETE CASCADE
    );

    CREATE TABLE dbo.Subjects (
        SubjectID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Subjects PRIMARY KEY,
        FacultyID INT NOT NULL,
        Name NVARCHAR(200) NOT NULL,
        CONSTRAINT UQ_Subjects_Faculty_Subject UNIQUE (FacultyID, SubjectID),
        CONSTRAINT FK_Subjects_Faculties FOREIGN KEY (FacultyID)
            REFERENCES dbo.Faculties(FacultyID) ON DELETE CASCADE
    );

    CREATE TABLE dbo.Users (
        UserID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
        UniversityID INT NOT NULL,
        FacultyID INT NOT NULL,
        Major NVARCHAR(150) NOT NULL,
        StudyYear INT NOT NULL,
        FullName NVARCHAR(150) NOT NULL,
        Email NVARCHAR(255) NOT NULL,
        PasswordHash NVARCHAR(255) NOT NULL,
        Role NVARCHAR(20) NOT NULL CONSTRAINT DF_Users_Role DEFAULT (N'Student'),
        CONSTRAINT UQ_Users_Email UNIQUE (Email),
        CONSTRAINT FK_Users_Faculties FOREIGN KEY (UniversityID, FacultyID)
            REFERENCES dbo.Faculties(UniversityID, FacultyID),
        CONSTRAINT CK_Users_Role CHECK (Role IN (N'Student', N'Admin')),
        CONSTRAINT CK_Users_StudyYear CHECK (StudyYear BETWEEN 1 AND 6)
    );

    CREATE TABLE dbo.Materials (
        MaterialID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Materials PRIMARY KEY,
        UserID INT NOT NULL,
        UniversityID INT NOT NULL,
        FacultyID INT NOT NULL,
        SubjectID INT NOT NULL,
        Title NVARCHAR(250) NOT NULL,
        Description NVARCHAR(MAX) NULL,
        StudyYear INT NOT NULL,
        Language NVARCHAR(5) NOT NULL,
        Category NVARCHAR(100) NOT NULL,
        Status NVARCHAR(20) NOT NULL CONSTRAINT DF_Materials_Status DEFAULT (N'Pending'),
        CONSTRAINT FK_Materials_Users FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID),
        CONSTRAINT FK_Materials_Universities FOREIGN KEY (UniversityID) REFERENCES dbo.Universities(UniversityID),
        CONSTRAINT FK_Materials_Faculties FOREIGN KEY (UniversityID, FacultyID)
            REFERENCES dbo.Faculties(UniversityID, FacultyID),
        CONSTRAINT FK_Materials_Subjects FOREIGN KEY (FacultyID, SubjectID)
            REFERENCES dbo.Subjects(FacultyID, SubjectID),
        CONSTRAINT CK_Materials_StudyYear CHECK (StudyYear BETWEEN 1 AND 6),
        CONSTRAINT CK_Materials_Language CHECK (Language IN (N'AZ', N'EN')),
        CONSTRAINT CK_Materials_Status CHECK (Status IN (N'Pending', N'Approved', N'Rejected'))
    );

    CREATE TABLE dbo.Uploads (
        UploadID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Uploads PRIMARY KEY,
        MaterialID INT NOT NULL,
        FileName NVARCHAR(255) NOT NULL,
        FilePath NVARCHAR(500) NOT NULL,
        FileType NVARCHAR(50) NOT NULL,
        FileSize BIGINT NOT NULL,
        CONSTRAINT UQ_Uploads_Material UNIQUE (MaterialID),
        CONSTRAINT FK_Uploads_Materials FOREIGN KEY (MaterialID)
            REFERENCES dbo.Materials(MaterialID) ON DELETE CASCADE,
        CONSTRAINT CK_Uploads_FileSize CHECK (FileSize > 0 AND FileSize <= 20971520)
    );

    CREATE TABLE dbo.Bookmarks (
        BookmarkID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Bookmarks PRIMARY KEY,
        UserID INT NOT NULL,
        MaterialID INT NOT NULL,
        CONSTRAINT UQ_Bookmarks_User_Material UNIQUE (UserID, MaterialID),
        CONSTRAINT FK_Bookmarks_Users FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID) ON DELETE CASCADE,
        CONSTRAINT FK_Bookmarks_Materials FOREIGN KEY (MaterialID)
            REFERENCES dbo.Materials(MaterialID) ON DELETE CASCADE
    );

    CREATE TABLE dbo.Votes (
        VoteID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Votes PRIMARY KEY,
        UserID INT NOT NULL,
        MaterialID INT NOT NULL,
        VoteValue INT NOT NULL,
        CONSTRAINT UQ_Votes_User_Material UNIQUE (UserID, MaterialID),
        CONSTRAINT FK_Votes_Users FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID) ON DELETE CASCADE,
        CONSTRAINT FK_Votes_Materials FOREIGN KEY (MaterialID)
            REFERENCES dbo.Materials(MaterialID) ON DELETE CASCADE,
        CONSTRAINT CK_Votes_VoteValue CHECK (VoteValue IN (-1, 1))
    );

    CREATE TABLE dbo.Quizzes (
        QuizID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Quizzes PRIMARY KEY,
        SubjectID INT NOT NULL,
        CreatedBy INT NOT NULL,
        Title NVARCHAR(250) NOT NULL,
        CONSTRAINT FK_Quizzes_Subjects FOREIGN KEY (SubjectID) REFERENCES dbo.Subjects(SubjectID),
        CONSTRAINT FK_Quizzes_Users FOREIGN KEY (CreatedBy) REFERENCES dbo.Users(UserID)
    );

    CREATE TABLE dbo.Questions (
        QuestionID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Questions PRIMARY KEY,
        QuizID INT NOT NULL,
        QuestionText NVARCHAR(MAX) NOT NULL,
        OptionA NVARCHAR(500) NOT NULL,
        OptionB NVARCHAR(500) NOT NULL,
        OptionC NVARCHAR(500) NOT NULL,
        OptionD NVARCHAR(500) NOT NULL,
        CorrectAnswer NCHAR(1) NOT NULL,
        CONSTRAINT FK_Questions_Quizzes FOREIGN KEY (QuizID)
            REFERENCES dbo.Quizzes(QuizID) ON DELETE CASCADE,
        CONSTRAINT CK_Questions_CorrectAnswer CHECK (CorrectAnswer IN (N'A', N'B', N'C', N'D'))
    );

    CREATE TABLE dbo.QuizAttempts (
        QuizAttemptID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_QuizAttempts PRIMARY KEY,
        QuizID INT NOT NULL,
        UserID INT NOT NULL,
        Score DECIMAL(7,2) NOT NULL,
        TotalQuestions INT NOT NULL,
        SubmittedAt DATETIME2(0) NOT NULL CONSTRAINT DF_QuizAttempts_SubmittedAt DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT FK_QuizAttempts_Quizzes FOREIGN KEY (QuizID) REFERENCES dbo.Quizzes(QuizID),
        CONSTRAINT FK_QuizAttempts_Users FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID),
        CONSTRAINT CK_QuizAttempts_TotalQuestions CHECK (TotalQuestions > 0),
        CONSTRAINT CK_QuizAttempts_Score CHECK (Score >= 0 AND Score <= TotalQuestions)
    );

    CREATE INDEX IX_Materials_University_Faculty_Subject
        ON dbo.Materials(UniversityID, FacultyID, SubjectID);
    CREATE INDEX IX_QuizAttempts_User_Quiz_SubmittedAt
        ON dbo.QuizAttempts(UserID, QuizID, SubmittedAt);

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
