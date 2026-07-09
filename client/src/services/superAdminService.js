import { api } from './api';

const superAdminService = {
  getAllUsers: async () => {
    const response = await api.get('/super-admin/users');
    return response; // api.js already returns data directly
  },
  promoteToAdmin: async (userId) => {
    const response = await api.put(`/super-admin/promote/${userId}`);
    return response;
  },
  demoteToUser: async (userId) => {
    const response = await api.put(`/super-admin/demote/${userId}`);
    return response;
  }
};

export default superAdminService;
