import { api, download } from "./api";

const SECTIONS = [
  "experience", "education", "skills", "projects",
  "certifications", "languages", "awards", "references",
];

export const resumesService = {
  list(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/api/resumes${qs ? `?${qs}` : ""}`);
  },
  create(title, templateId) {
    return api.post("/api/resumes", { title, template_id: templateId });
  },
  importResume(payload) {
    return api.post("/api/resumes/import", payload);
  },
  get(id) {
    return api.get(`/api/resumes/${id}`);
  },
  update(id, payload) {
    return api.put(`/api/resumes/${id}`, payload);
  },
  remove(id) {
    return api.delete(`/api/resumes/${id}`);
  },
  duplicate(id) {
    return api.post(`/api/resumes/${id}/duplicate`, {});
  },
  atsCheck(id) {
    return api.get(`/api/resumes/${id}/ats-check`);
  },
  downloadPdf(id, filename = "resume.pdf") { return download(`/api/resumes/${id}/download`, filename); },
};

// Generates addItem/updateItem/deleteItem/listItems for each resume subsection,
// e.g. resumeSections.experience.add(resumeId, {...})
export const resumeSections = Object.fromEntries(
  SECTIONS.map((name) => [
    name,
    {
      list: (resumeId) => api.get(`/api/resumes/${resumeId}/${name}`),
      add: (resumeId, payload) => api.post(`/api/resumes/${resumeId}/${name}`, payload),
      update: (resumeId, itemId, payload) => api.put(`/api/resumes/${resumeId}/${name}/${itemId}`, payload),
      remove: (resumeId, itemId) => api.delete(`/api/resumes/${resumeId}/${name}/${itemId}`),
    },
  ])
);
