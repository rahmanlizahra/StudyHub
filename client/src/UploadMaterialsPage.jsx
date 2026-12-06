import { useEffect, useRef, useState } from 'react';
import { getSubjects } from './services/academic.js';
import { uploadStudyMaterial } from './services/upload.js';
import './styles/UploadMaterials.css';
import './styles/UploadMaterialsStates.css';

const words = {
  en: {
    home: 'Dashboard', eyebrow: 'SHARE WHAT HELPS', title: 'Upload Materials', intro: 'Help your university community learn together by sharing a useful resource.',
    pendingNote: 'New materials are reviewed by an administrator before students can see them.', details: 'Material details', fileSection: 'Choose a PDF',
    titleLabel: 'Material title', titlePlaceholder: 'e.g. Introduction to Microeconomics — Lecture 3', university: 'University', faculty: 'Faculty',
    major: 'Major', subject: 'Subject', selectSubject: 'Select a subject', studyYear: 'Study year', selectYear: 'Select study year',
    years: ['1st year', '2nd year', '3rd year', '4th year', '5th year', '6th year'], language: 'Material language', selectLanguage: 'Select language',
    az: 'Azerbaijani', en: 'English', category: 'Category', selectCategory: 'Select a category',
    categories: ['Lecture Notes', 'Exam Questions', 'Presentations', 'Summaries', 'Practice Exercises'],
    description: 'Short description', descriptionPlaceholder: 'What will students find useful in this material?', optional: 'Optional',
    dropTitle: 'Drag and drop your PDF here', dropText: 'or choose a file from your device', browse: 'Choose PDF', fileRules: 'PDF only · Maximum size 20 MB',
    invalidType: 'Choose a PDF file.', tooLarge: 'The file is larger than 20 MB.', emptyFile: 'The selected file is empty.', fileRequired: 'Please choose a PDF file.',
    fileName: 'File name', removeFile: 'Remove selected file', required: 'Complete all required fields before continuing.', submit: 'Submit for review',
    submitting: 'Uploading…', uploadError: 'The PDF could not be uploaded. Check the information and try again.', success: 'Your PDF was uploaded and is awaiting administrator review.',
    subjectError: 'Subjects could not be loaded.', noSubjects: 'No subjects are available for your faculty.', profileLoading: 'Loading your academic profile…',
    profileError: 'Your academic profile is required to upload a material.', categoryIds: ['lecture-notes', 'exam-questions', 'presentations', 'summaries', 'practice-exercises'],
  },
  az: {
    home: 'İdarə paneli', eyebrow: 'FAYDALI MƏLUMAT PAYLAŞ', title: 'Material yüklə', intro: 'Faydalı resurs paylaşaraq universitet icmasının birlikdə öyrənməsinə kömək et.',
    pendingNote: 'Yeni materiallar tələbələrə görünməzdən əvvəl administrator tərəfindən yoxlanılır.', details: 'Material haqqında məlumat', fileSection: 'PDF faylı seç',
    titleLabel: 'Materialın adı', titlePlaceholder: 'məsələn, Mikroiqtisadiyyata giriş — 3-cü mühazirə', university: 'Universitet', faculty: 'Fakültə',
    major: 'İxtisas', subject: 'Fənn', selectSubject: 'Fənn seç', studyYear: 'Təhsil ili', selectYear: 'Təhsil ilini seç',
    years: ['1-ci il', '2-ci il', '3-cü il', '4-cü il', '5-ci il', '6-cı il'], language: 'Materialın dili', selectLanguage: 'Dil seç',
    az: 'Azərbaycan dili', en: 'İngilis dili', category: 'Kateqoriya', selectCategory: 'Kateqoriya seç',
    categories: ['Mühazirə qeydləri', 'İmtahan sualları', 'Təqdimatlar', 'Xülasələr', 'Məşq tapşırıqları'],
    description: 'Qısa təsvir', descriptionPlaceholder: 'Bu material digər tələbələrə necə faydalı olacaq?', optional: 'İstəyə bağlı',
    dropTitle: 'PDF faylını bura çəkib burax', dropText: 'və ya cihazından fayl seç', browse: 'PDF seç', fileRules: 'Yalnız PDF · Maksimum ölçü 20 MB',
    invalidType: 'PDF faylı seç.', tooLarge: 'Faylın ölçüsü 20 MB-dan çoxdur.', emptyFile: 'Seçilmiş fayl boşdur.', fileRequired: 'Davam etmək üçün PDF faylı seç.',
    fileName: 'Faylın adı', removeFile: 'Seçilmiş faylı sil', required: 'Davam etməzdən əvvəl tələb olunan xanaları doldur.', submit: 'Yoxlamaya göndər',
    submitting: 'Yüklənir…', uploadError: 'PDF yüklənmədi. Məlumatları yoxla və yenidən cəhd et.', success: 'PDF yükləndi və administratorun yoxlamasını gözləyir.',
    subjectError: 'Fənləri yükləmək mümkün olmadı.', noSubjects: 'Fakültən üçün fənn tapılmadı.', profileLoading: 'Təhsil profilin yüklənir…',
    profileError: 'Material yükləmək üçün təhsil profilin tələb olunur.', categoryIds: ['lecture-notes', 'exam-questions', 'presentations', 'summaries', 'practice-exercises'],
  },
};

const maxFileBytes = 20 * 1024 * 1024;

function formatSize(bytes, language) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadMaterialsPage({ language = 'en', onNavigate, profile }) {
  const t = words[language] || words.en;
  const inputRef = useRef(null);
  const formRef = useRef(null);
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [subjectState, setSubjectState] = useState('loading');

  useEffect(() => {
    if (!profile?.facultyId) { setSubjectState('error'); return undefined; }
    let active = true;
    setSubjectState('loading');
    getSubjects(profile.facultyId).then((items) => {
      if (active) { setSubjects(items); setSubjectState(items.length ? 'ready' : 'empty'); }
    }).catch(() => { if (active) setSubjectState('error'); });
    return () => { active = false; };
  }, [profile?.facultyId]);

  function acceptFile(candidate) {
    if (!candidate) return;
    if (!candidate.name.toLowerCase().endsWith('.pdf') || (candidate.type && candidate.type !== 'application/pdf')) {
      setFile(null); setFileError(t.invalidType); if (inputRef.current) inputRef.current.value = ''; return;
    }
    if (candidate.size === 0) { setFile(null); setFileError(t.emptyFile); if (inputRef.current) inputRef.current.value = ''; return; }
    if (candidate.size > maxFileBytes) { setFile(null); setFileError(t.tooLarge); if (inputRef.current) inputRef.current.value = ''; return; }
    setFile(candidate); setFileError(''); setSubmitError(''); setSuccess(false);
  }

  async function submit(event) {
    event.preventDefault();
    setFileError(''); setSubmitError(''); setSuccess(false);
    if (!event.currentTarget.checkValidity()) { setSubmitError(t.required); return; }
    if (!file) { setFileError(t.fileRequired); return; }
    setBusy(true);
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    values.subjectId = Number(values.subjectId);
    values.studyYear = Number(values.studyYear);
    try {
      await uploadStudyMaterial(values, file);
      formRef.current?.reset(); setFile(null); if (inputRef.current) inputRef.current.value = ''; setSuccess(true);
    } catch { setSubmitError(t.uploadError); }
    finally { setBusy(false); }
  }

  return <section className="upload-page">
    <div className="upload-breadcrumb"><button type="button" onClick={() => onNavigate?.('dashboard')}>{t.home}</button><span>/</span><strong>{t.title}</strong></div>
    <header className="upload-heading"><div><span className="upload-eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.intro}</p></div><div className="upload-heading-mark" aria-hidden="true"><span>↥</span></div></header>
    <div className="upload-service-note" role="status"><span className="upload-status-dot"/><p>{t.pendingNote}</p></div>
    {success && <p className="upload-success" role="status">{t.success}</p>}
    {!profile && <p className="upload-submit-error" role="alert">{t.profileLoading}</p>}

    <form ref={formRef} className="upload-form" onSubmit={submit} noValidate>
      <div className="upload-form-columns">
        <section className="upload-panel upload-file-panel">
          <div className="upload-panel-heading"><span className="upload-step">01</span><div><h2>{t.fileSection}</h2><p>{t.fileRules}</p></div></div>
          <div className={`upload-dropzone ${dragging ? 'is-dragging' : ''} ${fileError ? 'has-error' : ''}`} onDragEnter={(e) => { e.preventDefault(); setDragging(true); }} onDragOver={(e) => e.preventDefault()} onDragLeave={(e) => { if (e.currentTarget === e.target) setDragging(false); }} onDrop={(e) => { e.preventDefault(); setDragging(false); acceptFile(e.dataTransfer.files?.[0]); }}>
            <input ref={inputRef} className="upload-hidden-input" type="file" accept=".pdf,application/pdf" onChange={(e) => acceptFile(e.target.files?.[0])} aria-label={t.fileSection}/>
            <span className="upload-cloud-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4m-5 5 5-5 5 5"/><path d="M5 14v5h14v-5"/></svg></span>
            <strong>{t.dropTitle}</strong><span className="upload-drop-or">{t.dropText}</span><button type="button" className="upload-browse" onClick={() => inputRef.current?.click()}>{t.browse}</button><small>{t.fileRules}</small>
          </div>
          {fileError && <p className="upload-field-error" role="alert">{fileError}</p>}
          {file && <div className="upload-file-preview"><span className="upload-file-type">PDF</span><span className="upload-file-meta"><strong>{file.name}</strong><small>{formatSize(file.size, language)}</small></span><button type="button" aria-label={t.removeFile} title={t.removeFile} onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = ''; }}>×</button></div>}
          <div className="upload-file-tip"><span>i</span><p>{language === 'az' ? 'Yalnız paylaşmağa icazən olan faylları göndər.' : 'Only share files you have permission to distribute.'}</p></div>
        </section>

        <section className="upload-panel upload-details-panel">
          <div className="upload-panel-heading"><span className="upload-step">02</span><div><h2>{t.details}</h2><p>{language === 'az' ? 'Tələbələrə uyğun materialı tapmağa kömək et.' : 'Help students find the right resource.'}</p></div></div>
          <div className="upload-fields">
            <label className="upload-field upload-field-wide">{t.titleLabel}<input name="title" type="text" required maxLength="250" placeholder={t.titlePlaceholder}/></label>
            <label className="upload-field">{t.university}<input value={profile?.universityName || ''} readOnly/></label>
            <label className="upload-field">{t.faculty}<input value={profile?.facultyName || ''} readOnly/></label>
            <label className="upload-field">{t.major}<input value={profile?.major || ''} readOnly/></label>
            <label className="upload-field">{t.subject}<select name="subjectId" required defaultValue="" disabled={subjectState !== 'ready'}><option value="">{subjectState === 'loading' ? (language === 'az' ? 'Fənlər yüklənir…' : 'Loading subjects…') : t.selectSubject}</option>{subjects.map((subject) => <option key={subject.subjectId} value={subject.subjectId}>{subject.name}</option>)}</select>{subjectState === 'error' && <small role="alert">{t.subjectError}</small>}{subjectState === 'empty' && <small>{t.noSubjects}</small>}</label>
            <label className="upload-field">{t.studyYear}<select name="studyYear" required defaultValue=""><option value="">{t.selectYear}</option>{t.years.map((year, index) => <option key={year} value={index + 1}>{year}</option>)}</select></label>
            <label className="upload-field">{t.language}<select name="language" required defaultValue=""><option value="">{t.selectLanguage}</option><option value="az">{t.az}</option><option value="en">{t.en}</option></select></label>
            <label className="upload-field">{t.category}<select name="category" required defaultValue=""><option value="">{t.selectCategory}</option>{t.categories.map((category, index) => <option key={category} value={t.categoryIds[index]}>{category}</option>)}</select></label>
            <label className="upload-field upload-field-wide">{t.description} <span className="upload-optional">· {t.optional}</span><textarea name="description" rows="3" maxLength="2000" placeholder={t.descriptionPlaceholder}/></label>
          </div>
        </section>
      </div>
      {submitError && <p className="upload-submit-error" role="alert">{submitError}</p>}
      <div className="upload-submit-row"><span>{t.fileRules}</span><button className="upload-submit" type="submit" disabled={busy || !profile || subjectState !== 'ready'}>{busy ? t.submitting : t.submit}<span>↗</span></button></div>
    </form>
  </section>;
}
