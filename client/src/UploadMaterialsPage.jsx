import { useRef, useState } from 'react';
import { uploadStudyMaterial } from './services/upload.js';
import { UNIVERSITIES, universityOptionLabel } from './data/universities.js';
import './styles/UploadMaterials.css';

const words = {
  en: {
    home: 'Dashboard', eyebrow: 'SHARE WHAT HELPS', title: 'Upload Materials', intro: 'Help your university community learn together by sharing a useful resource.',
    serviceNotice: 'Uploads are not connected yet. You can review the form, but submitting will not send or save your file.',
    details: 'Material details', fileSection: 'Choose a file', titleLabel: 'Material title', titlePlaceholder: 'e.g. Introduction to Microeconomics — Lecture 3',
    university: 'University', selectUniversity: 'Select a university', faculty: 'Faculty', facultyPlaceholder: 'Enter faculty name',
    major: 'Major', majorPlaceholder: 'Enter your major', subject: 'Subject', subjectPlaceholder: 'e.g. Microeconomics',
    studyYear: 'Study year', selectYear: 'Select study year', years: ['1st year', '2nd year', '3rd year', '4th year', '5th year or above'],
    language: 'Material language', selectLanguage: 'Select language', az: 'Azerbaijani', en: 'English',
    category: 'Category', selectCategory: 'Select a category', categories: ['Lecture Notes', 'Exam Questions', 'Presentations', 'Summaries', 'Practice Exercises'],
    description: 'Short description', descriptionPlaceholder: 'What will students find useful in this material?', optional: 'Optional',
    dropTitle: 'Drag and drop your file here', dropText: 'or choose a file from your device', browse: 'Choose file', fileRules: 'PDF, DOCX or PPTX · Maximum size 20 MB',
    invalidType: 'Choose a PDF, DOCX or PPTX file.', tooLarge: 'The file is larger than 20 MB.', emptyFile: 'The selected file is empty.', fileRequired: 'Please choose a file to continue.',
    fileName: 'File name', fileSize: 'File size', fileType: 'File type', removeFile: 'Remove selected file',
    required: 'Complete all required fields before continuing.', submit: 'Submit Material', submitting: 'Submitting…',
    notConnected: 'Upload service is not connected. Your file and details have not been uploaded or saved.',
    other: 'Other', otherUniversity: 'University name', otherPlaceholder: 'Enter university name',
    languageHint: 'Choose the language used in the material.', back: 'Back to dashboard',
  },
  az: {
    home: 'İdarə paneli', eyebrow: 'FAYDALI MƏLUMATI PAYLAŞ', title: 'Material yüklə', intro: 'Faydalı resurs paylaşaraq universitet icmasının birlikdə öyrənməsinə kömək et.',
    serviceNotice: 'Yükləmə xidməti hələ qoşulmayıb. Formaya baxa bilərsən, lakin göndərdikdə fayl ötürülməyəcək və yadda saxlanmayacaq.',
    details: 'Material haqqında məlumat', fileSection: 'Fayl seç', titleLabel: 'Materialın adı', titlePlaceholder: 'məsələn, Mikroiqtisadiyyata giriş — 3-cü mühazirə',
    university: 'Universitet', selectUniversity: 'Universitet seç', faculty: 'Fakültə', facultyPlaceholder: 'Fakültənin adını daxil et',
    major: 'İxtisas', majorPlaceholder: 'İxtisasını daxil et', subject: 'Fənn', subjectPlaceholder: 'məsələn, Mikroiqtisadiyyat',
    studyYear: 'Təhsil ili', selectYear: 'Təhsil ilini seç', years: ['1-ci il', '2-ci il', '3-cü il', '4-cü il', '5-ci il və yuxarı'],
    language: 'Materialın dili', selectLanguage: 'Dil seç', az: 'Azərbaycan dili', en: 'İngilis dili',
    category: 'Kateqoriya', selectCategory: 'Kateqoriya seç', categories: ['Mühazirə qeydləri', 'İmtahan sualları', 'Təqdimatlar', 'Xülasələr', 'Məşq tapşırıqları'],
    description: 'Qısa təsvir', descriptionPlaceholder: 'Bu material digər tələbələrə necə faydalı olacaq?', optional: 'İstəyə bağlı',
    dropTitle: 'Faylı buraya çəkib burax', dropText: 'və ya cihazından fayl seç', browse: 'Fayl seç', fileRules: 'PDF, DOCX və ya PPTX · Maksimum ölçü 20 MB',
    invalidType: 'PDF, DOCX və ya PPTX faylı seç.', tooLarge: 'Faylın ölçüsü 20 MB-dan çoxdur.', emptyFile: 'Seçilmiş fayl boşdur.', fileRequired: 'Davam etmək üçün fayl seç.',
    fileName: 'Faylın adı', fileSize: 'Faylın ölçüsü', fileType: 'Fayl növü', removeFile: 'Seçilmiş faylı sil',
    required: 'Davam etməzdən əvvəl tələb olunan xanaları doldur.', submit: 'Materialı göndər', submitting: 'Göndərilir…',
    notConnected: 'Yükləmə xidməti qoşulmayıb. Faylın və məlumatların yüklənməyib və yadda saxlanmayıb.',
    other: 'Digər', otherUniversity: 'Universitetin adı', otherPlaceholder: 'Universitetin adını daxil et',
    languageHint: 'Materialda istifadə olunan dili seç.', back: 'İdarə panelinə qayıt',
  },
};

const universityCodes = UNIVERSITIES.map(({ value }) => value);
const fileExtensions = ['pdf', 'docx', 'pptx'];
const maxFileBytes = 20 * 1024 * 1024;
const categoryIds = ['lecture-notes', 'exam-questions', 'presentations', 'summaries', 'practice-exercises'];

function formatSize(bytes, language) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadMaterialsPage({ language = 'en', onNavigate }) {
  const t = words[language];
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [university, setUniversity] = useState('');
  const [fileError, setFileError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);

  function acceptFile(candidate) {
    if (!candidate) return;
    const extension = candidate.name.split('.').pop()?.toLowerCase();
    if (!fileExtensions.includes(extension)) { setFile(null); setFileError(t.invalidType); if (inputRef.current) inputRef.current.value = ''; return; }
    if (candidate.size === 0) { setFile(null); setFileError(t.emptyFile); if (inputRef.current) inputRef.current.value = ''; return; }
    if (candidate.size > maxFileBytes) { setFile(null); setFileError(t.tooLarge); if (inputRef.current) inputRef.current.value = ''; return; }
    setFile(candidate);
    setFileError('');
    setSubmitError('');
  }

  async function submit(event) {
    event.preventDefault();
    setFileError('');
    setSubmitError('');
    if (!event.currentTarget.checkValidity()) { setSubmitError(t.required); return; }
    if (!file) { setFileError(t.fileRequired); return; }
    setBusy(true);
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    values.university = university === 'Other' ? values.otherUniversity : university;
    values.studyYear = Number(values.studyYear);
    try { await uploadStudyMaterial(values, file); }
    catch { setSubmitError(t.notConnected); }
    finally { setBusy(false); }
  }

  return <section className="upload-page">
    <div className="upload-breadcrumb"><button type="button" onClick={() => onNavigate?.('dashboard')}>{t.home}</button><span>/</span><strong>{t.title}</strong></div>
    <header className="upload-heading"><div><span className="upload-eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.intro}</p></div><div className="upload-heading-mark" aria-hidden="true"><span>↥</span></div></header>
    <div className="upload-service-note" role="status"><span className="upload-status-dot"/><p>{t.serviceNotice}</p></div>

    <form className="upload-form" onSubmit={submit} noValidate>
      <div className="upload-form-columns">
        <section className="upload-panel upload-file-panel">
          <div className="upload-panel-heading"><span className="upload-step">01</span><div><h2>{t.fileSection}</h2><p>{t.fileRules}</p></div></div>
          <div className={`upload-dropzone ${dragging ? 'is-dragging' : ''} ${fileError ? 'has-error' : ''}`} onDragEnter={(e) => { e.preventDefault(); setDragging(true); }} onDragOver={(e) => e.preventDefault()} onDragLeave={(e) => { if (e.currentTarget === e.target) setDragging(false); }} onDrop={(e) => { e.preventDefault(); setDragging(false); acceptFile(e.dataTransfer.files?.[0]); }}>
            <input ref={inputRef} className="upload-hidden-input" type="file" accept=".pdf,.docx,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation" onChange={(e) => acceptFile(e.target.files?.[0])} aria-label={t.fileSection}/>
            <span className="upload-cloud-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4m-5 5 5-5 5 5"/><path d="M5 14v5h14v-5"/></svg></span>
            <strong>{t.dropTitle}</strong><span className="upload-drop-or">{t.dropText}</span>
            <button type="button" className="upload-browse" onClick={() => inputRef.current?.click()}>{t.browse}</button>
            <small>{t.fileRules}</small>
          </div>
          {fileError && <p className="upload-field-error" role="alert">{fileError}</p>}
          {file && <div className="upload-file-preview"><span className="upload-file-type">{file.name.split('.').pop().toUpperCase()}</span><span className="upload-file-meta"><strong>{file.name}</strong><small>{formatSize(file.size, language)}</small></span><button type="button" aria-label={t.removeFile} title={t.removeFile} onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = ''; }}>×</button></div>}
          <div className="upload-file-tip"><span>i</span><p>{language === 'az' ? 'Yalnız müəllif hüquqlarına hörmət edən və paylaşmağa icazən olan faylları göndər.' : 'Only share files you have permission to distribute and that respect copyright.'}</p></div>
        </section>

        <section className="upload-panel upload-details-panel">
          <div className="upload-panel-heading"><span className="upload-step">02</span><div><h2>{t.details}</h2><p>{language === 'az' ? 'Tələbələrə materialı tapmağa kömək et.' : 'Help students find the right resource.'}</p></div></div>
          <div className="upload-fields">
            <label className="upload-field upload-field-wide">{t.titleLabel}<input name="title" type="text" required maxLength="120" placeholder={t.titlePlaceholder}/></label>
            <label className="upload-field">{t.university}<select name="university" required value={university} onChange={(e) => setUniversity(e.target.value)}><option value="">{t.selectUniversity}</option>{universityCodes.map((code) => <option key={code} value={code}>{universityOptionLabel(code, language)}</option>)}</select></label>
            {university === 'Other' && <label className="upload-field">{t.otherUniversity}<input name="otherUniversity" type="text" required maxLength="100" placeholder={t.otherPlaceholder}/></label>}
            <label className="upload-field">{t.faculty}<input name="faculty" type="text" required maxLength="100" placeholder={t.facultyPlaceholder}/></label>
            <label className="upload-field">{t.major}<input name="major" type="text" required maxLength="100" placeholder={t.majorPlaceholder}/></label>
            <label className="upload-field">{t.subject}<input name="subject" type="text" required maxLength="100" placeholder={t.subjectPlaceholder}/></label>
            <label className="upload-field">{t.studyYear}<select name="studyYear" required defaultValue=""><option value="">{t.selectYear}</option>{t.years.map((year, index) => <option key={year} value={index + 1}>{year}</option>)}</select></label>
            <label className="upload-field">{t.language}<select name="language" required defaultValue=""><option value="">{t.selectLanguage}</option><option value="az">{t.az}</option><option value="en">{t.en}</option></select><small>{t.languageHint}</small></label>
            <label className="upload-field">{t.category}<select name="category" required defaultValue=""><option value="">{t.selectCategory}</option>{t.categories.map((category, index) => <option key={category} value={categoryIds[index]}>{category}</option>)}</select></label>
            <label className="upload-field upload-field-wide">{t.description} <span className="upload-optional">· {t.optional}</span><textarea name="description" rows="3" maxLength="300" placeholder={t.descriptionPlaceholder}/></label>
          </div>
        </section>
      </div>
      {submitError && <p className="upload-submit-error" role="alert">{submitError}</p>}
      <div className="upload-submit-row"><span>{language === 'az' ? 'Fayl ölçüsü limiti: 20 MB' : 'File size limit: 20 MB'}</span><button className="upload-submit" type="submit" disabled={busy}>{busy ? t.submitting : t.submit}<span>↗</span></button></div>
    </form>
  </section>;
}
