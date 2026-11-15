// Data boundary for future Supabase-backed dashboard queries and mutations.
const unavailable = () => { throw new Error('DASHBOARD_NOT_CONFIGURED'); };

export const getStudentProfile = unavailable;
export const getRecentActivity = unavailable;
export const getStudyMaterials = unavailable;
export const getSavedMaterials = unavailable;
export const updateStudentProfile = unavailable;
export const uploadStudyMaterial = unavailable;
