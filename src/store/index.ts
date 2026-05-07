import { create } from 'zustand';
import { Project, Criterion, Alternative } from '@/types';
import { storage } from '@/lib/storage';

interface AppState {
  projects: Project[];
  currentProjectId: string | null;
  isSidebarOpen: boolean;
  
  loadProjects: () => void;
  setCurrentProjectId: (id: string | null) => void;
  toggleSidebar: () => void;
  
  createProject: (name: string, description?: string) => Project;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => Project | undefined;
  
  addCriterion: (projectId: string, criterion: Omit<Criterion, 'id' | 'order'>) => void;
  updateCriterion: (projectId: string, criterionId: string, updates: Partial<Criterion>) => void;
  deleteCriterion: (projectId: string, criterionId: string) => void;
  reorderCriteria: (projectId: string, criteriaIds: string[]) => void;
  
  addAlternative: (projectId: string, alternative: Omit<Alternative, 'id' | 'scores'>) => void;
  updateAlternative: (projectId: string, alternativeId: string, updates: Partial<Alternative>) => void;
  deleteAlternative: (projectId: string, alternativeId: string) => void;
  updateScore: (projectId: string, alternativeId: string, criterionId: string, value: number) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  projects: [],
  currentProjectId: null,
  isSidebarOpen: true,
  
  loadProjects: () => {
    const projects = storage.getProjects();
    set({ projects });
  },
  
  setCurrentProjectId: (id) => set({ currentProjectId: id }),
  
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  
  createProject: (name, description) => {
    const project: Project = {
      id: crypto.randomUUID(),
      name,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      criteria: [],
      alternatives: [],
      history: [],
    };
    
    set((state) => {
      const projects = [...state.projects, project];
      storage.saveProjects(projects);
      return { projects };
    });
    
    return project;
  },
  
  updateProject: (id, updates) => {
    set((state) => {
      const projects = state.projects.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      );
      storage.saveProjects(projects);
      return { projects };
    });
  },
  
  deleteProject: (id) => {
    set((state) => {
      const projects = state.projects.filter((p) => p.id !== id);
      storage.saveProjects(projects);
      return {
        projects,
        currentProjectId: state.currentProjectId === id ? null : state.currentProjectId,
      };
    });
  },
  
  duplicateProject: (id) => {
    const duplicated = storage.duplicateProject(id);
    if (duplicated) {
      set((state) => ({ projects: [...state.projects, duplicated] }));
    }
    return duplicated;
  },
  
  addCriterion: (projectId, criterion) => {
    set((state) => {
      const projects = state.projects.map((p) => {
        if (p.id === projectId) {
          const newCriterion: Criterion = {
            ...criterion,
            id: crypto.randomUUID(),
            order: p.criteria.length,
          };
          
          const newAlternatives = p.alternatives.map((a) => ({
            ...a,
            scores: { ...a.scores, [newCriterion.id]: 0 },
          }));
          
          return {
            ...p,
            criteria: [...p.criteria, newCriterion],
            alternatives: newAlternatives,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      storage.saveProjects(projects);
      return { projects };
    });
  },
  
  updateCriterion: (projectId, criterionId, updates) => {
    set((state) => {
      const projects = state.projects.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            criteria: p.criteria.map((c) =>
              c.id === criterionId ? { ...c, ...updates } : c
            ),
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      storage.saveProjects(projects);
      return { projects };
    });
  },
  
  deleteCriterion: (projectId, criterionId) => {
    set((state) => {
      const projects = state.projects.map((p) => {
        if (p.id === projectId) {
          const newCriteria = p.criteria.filter((c) => c.id !== criterionId);
          const newAlternatives = p.alternatives.map((a) => {
            const { [criterionId]: _, ...scores } = a.scores;
            return { ...a, scores };
          });
          
          return {
            ...p,
            criteria: newCriteria,
            alternatives: newAlternatives,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      storage.saveProjects(projects);
      return { projects };
    });
  },
  
  reorderCriteria: (projectId, criteriaIds) => {
    set((state) => {
      const projects = state.projects.map((p) => {
        if (p.id === projectId) {
          const newCriteria = criteriaIds.map((id, index) => {
            const criterion = p.criteria.find((c) => c.id === id);
            return criterion ? { ...criterion, order: index } : criterion!;
          });
          
          return {
            ...p,
            criteria: newCriteria,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      storage.saveProjects(projects);
      return { projects };
    });
  },
  
  addAlternative: (projectId, alternative) => {
    set((state) => {
      const projects = state.projects.map((p) => {
        if (p.id === projectId) {
          const scores: Record<string, number> = {};
          p.criteria.forEach((c) => {
            scores[c.id] = 0;
          });
          
          const newAlternative: Alternative = {
            ...alternative,
            id: crypto.randomUUID(),
            scores,
          };
          
          return {
            ...p,
            alternatives: [...p.alternatives, newAlternative],
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      storage.saveProjects(projects);
      return { projects };
    });
  },
  
  updateAlternative: (projectId, alternativeId, updates) => {
    set((state) => {
      const projects = state.projects.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            alternatives: p.alternatives.map((a) =>
              a.id === alternativeId ? { ...a, ...updates } : a
            ),
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      storage.saveProjects(projects);
      return { projects };
    });
  },
  
  deleteAlternative: (projectId, alternativeId) => {
    set((state) => {
      const projects = state.projects.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            alternatives: p.alternatives.filter((a) => a.id !== alternativeId),
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      storage.saveProjects(projects);
      return { projects };
    });
  },
  
  updateScore: (projectId, alternativeId, criterionId, value) => {
    set((state) => {
      const projects = state.projects.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            alternatives: p.alternatives.map((a) =>
              a.id === alternativeId
                ? { ...a, scores: { ...a.scores, [criterionId]: value } }
                : a
            ),
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      storage.saveProjects(projects);
      return { projects };
    });
  },
}));