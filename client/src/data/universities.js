// Canonical university IDs shared by registration, material forms, filters, and admin views.
export const UNIVERSITIES = [
  { value: 'ASOIU', short: 'ASOIU', en: 'Azerbaijan State Oil and Industry University', az: 'Azərbaycan Dövlət Neft və Sənaye Universiteti' },
  { value: 'ADA', short: 'ADA', en: 'ADA University', az: 'ADA Universiteti' },
  { value: 'BSU', short: 'BSU', en: 'Baku State University', az: 'Bakı Dövlət Universiteti' },
  { value: 'UNEC', short: 'UNEC', en: 'Azerbaijan State University of Economics', az: 'Azərbaycan Dövlət İqtisad Universiteti' },
  { value: 'DIA', short: 'DİA', en: 'Academy of Public Administration under the President of the Republic of Azerbaijan', az: 'Azərbaycan Respublikasının Prezidenti yanında Dövlət İdarəçilik Akademiyası' },
  { value: 'AZTU', short: 'AzTU', en: 'Azerbaijan Technical University', az: 'Azərbaycan Texniki Universiteti' },
  { value: 'Other', short: 'Other', en: 'Other', az: 'Digər' },
];

export function universityOptionLabel(university, language = 'en', includeExistingNames = false) {
  const entry = UNIVERSITIES.find((item) => item.value === university || item.short === university);
  if (!entry) return university;
  if (entry.value === 'Other') return language === 'az' ? entry.az : entry.en;
  const isNew = entry.value === 'DIA' || entry.value === 'AZTU';
  if (!includeExistingNames && !isNew) return entry.short;
  return `${entry.short} — ${entry[language === 'az' ? 'az' : 'en']}`;
}
