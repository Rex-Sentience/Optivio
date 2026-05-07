import { Project } from '@/types';

const STORAGE_KEY = 'optivio_projects';

export const storage = {
  getProjects: (): Project[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveProjects: (projects: Project[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  },

  getProject: (id: string): Project | undefined => {
    const projects = storage.getProjects();
    return projects.find(p => p.id === id);
  },

  saveProject: (project: Project): void => {
    const projects = storage.getProjects();
    const index = projects.findIndex(p => p.id === project.id);
    if (index !== -1) {
      projects[index] = { ...project, updatedAt: new Date().toISOString() };
    } else {
      projects.push(project);
    }
    storage.saveProjects(projects);
  },

  deleteProject: (id: string): void => {
    const projects = storage.getProjects().filter(p => p.id !== id);
    storage.saveProjects(projects);
  },

  duplicateProject: (id: string): Project | undefined => {
    const original = storage.getProject(id);
    if (!original) return undefined;
    
    const duplicated: Project = {
      ...original,
      id: crypto.randomUUID(),
      name: `${original.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      criteria: original.criteria.map(c => ({ ...c, id: crypto.randomUUID() })),
      alternatives: original.alternatives.map(a => ({ ...a, id: crypto.randomUUID() })),
      history: [],
    };
    
    const projects = storage.getProjects();
    projects.push(duplicated);
    storage.saveProjects(projects);
    
    return duplicated;
  },
};