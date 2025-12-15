import api from "./api";
import type {
  LoginRequest,
  LoginResponse,
  User,
  Topic,
  PaginationParams,
  PaginationResponse,
  RegistrationPeriod,
  Unit,
  LevelTopic,
  MajorTopic,
  DocumentType,
  Tag,
} from "../types";

// Auth Service
export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    console.log("📤 Sending login request:", { email: data.email, password: "***" });
    const response = await api.post("/auth/login", data);
    console.log("📥 Login response full:", response);
    console.log("📥 Login response.data:", response.data);
    console.log("📥 Available keys:", Object.keys(response.data || {}));
    
    // Check different possible token keys from backend
    const token = response.data.access_token || 
                  response.data.accessToken || 
                  response.data.token || 
                  response.data.data?.access_token;
    
    const user = response.data.user || 
                 response.data.data?.user;
    
    const expiresIn = response.data.expiresIn || 
                      response.data.expires_in ||
                      response.data.data?.expiresIn;
    
    console.log("🔑 Extracted token:", token ? `${token.substring(0, 20)}...` : "UNDEFINED/NULL");
    console.log("👤 Extracted user:", user);
    console.log("⏰ Token expires in:", expiresIn, "seconds");
    
    if (!token) {
      console.error("❌ No token found in response! Response structure:", response.data);
      throw new Error("No token in response");
    }
    
    return {
      access_token: token,
      refresh_token: response.data.refresh_token || response.data.refreshToken || "",
      user: user,
      expiresIn: expiresIn
    };
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get("/auth/profile");
    return response.data;
  },

  updateProfile: async (data: {
    firstName: string;
    lastName: string;
    email?: string;
    phoneNumber?: string;
  }): Promise<User> => {
    // User tự update profile của mình, không cần userId trong params
    const response = await api.patch("/auth/update-profile", data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post("/auth/logout");
  },
};

// Topics Service
export const topicsService = {
  getAll: async (
    params?: PaginationParams
  ): Promise<PaginationResponse<Topic>> => {
    const response = await api.get("/topics", { params });
    return response.data;
  },

  getById: async (id: number): Promise<Topic> => {
    const response = await api.get(`/topics/${id}`);
    return response.data;
  },

  approve: async (id: number, reason?: string): Promise<Topic> => {
    const response = await api.put(`/topics/${id}/approve`, { reason });
    return response.data;
  },

  reject: async (id: number, reason: string): Promise<Topic> => {
    const response = await api.put(`/topics/${id}/reject`, { reason });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/topics/${id}`);
  },
};

// Users Service
export const usersService = {
  getAll: async (
    params?: PaginationParams
  ): Promise<PaginationResponse<User>> => {
    const response = await api.get("/users", { params });
    return response.data;
  },

  getById: async (id: string): Promise<User> => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  block: async (id: string): Promise<User> => {
    const response = await api.put(`/users/${id}/block`);
    return response.data;
  },

  unblock: async (id: string): Promise<User> => {
    const response = await api.put(`/users/${id}/unblock`);
    return response.data;
  },
};

// Registration Periods Service
export const registrationPeriodsService = {
  getAll: async (): Promise<RegistrationPeriod[]> => {
    const response = await api.get("/registration-periods");
    return response.data;
  },

  create: async (data: {
    startDate: string;
    endDate: string;
  }): Promise<RegistrationPeriod> => {
    const response = await api.post("/registration-periods", data);
    return response.data;
  },

  update: async (
    id: number,
    data: { startDate: string; endDate: string }
  ): Promise<RegistrationPeriod> => {
    const response = await api.put(`/registration-periods/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/registration-periods/${id}`);
  },
};

// Master Data Services
export const masterDataService = {
  // Units
  getUnits: async (): Promise<Unit[]> => {
    const response = await api.get("/units");
    return response.data;
  },

  // Level Topics
  getLevelTopics: async (): Promise<LevelTopic[]> => {
    const response = await api.get("/level-topics");
    return response.data;
  },

  // Major Topics
  getMajorTopics: async (): Promise<MajorTopic[]> => {
    const response = await api.get("/major-topics");
    return response.data;
  },

  // Document Types
  getDocumentTypes: async (): Promise<DocumentType[]> => {
    const response = await api.get("/document-types");
    return response.data;
  },

  // Tags
  getTags: async (): Promise<Tag[]> => {
    const response = await api.get("/tags");
    return response.data;
  },
};

// Re-export all admin services
export * from "./services";
