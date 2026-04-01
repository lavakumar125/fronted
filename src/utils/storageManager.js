const STORAGE_KEY = 'lms_data';

const initialData = {
  users: [
    { 
      id: 1, 
      name: 'Admin User', 
      email: 'admin@lms.com', 
      role: 'ADMIN',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'
    },
    { 
      id: 101, 
      name: 'Employee Demo', 
      email: 'employee@lms.com', 
      role: 'EMPLOYEE',
      balances: { sick: 12, casual: 10, earned: 15 },
      used: { sick: 2, casual: 1, earned: 0 },
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=employee'
    }
  ],
  leaves: [
    {
      id: 501,
      userId: 101,
      userName: 'Employee Demo',
      type: 'Sick Leave',
      startDate: '2026-03-20',
      endDate: '2026-03-21',
      reason: 'Regular medical checkup',
      status: 'Approved',
      appliedAt: '2026-03-15'
    },
    {
      id: 502,
      userId: 101,
      userName: 'Employee Demo',
      type: 'Casual Leave',
      startDate: '2026-04-05',
      endDate: '2026-04-06',
      reason: 'Family function',
      status: 'Pending',
      appliedAt: '2026-03-28'
    }
  ],
  notifications: [
    { id: 901, userId: 101, message: 'Your Sick Leave was Approved', type: 'success', read: false, time: '2 days ago' }
  ]
};

export const storageManager = {
  init: () => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    }
  },

  getData: () => JSON.parse(localStorage.getItem(STORAGE_KEY)),

  saveData: (data) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data)),

  // LEAVES
  getLeaves: () => storageManager.getData().leaves,
  
  applyLeave: (leave) => {
    const data = storageManager.getData();
    const newLeave = {
      ...leave,
      id: Date.now(),
      status: 'Pending',
      appliedAt: new Date().toISOString()
    };
    data.leaves.unshift(newLeave);
    storageManager.saveData(data);
    return newLeave;
  },

  updateLeaveStatus: (id, status, adminComment = '') => {
    const data = storageManager.getData();
    const leaveIndex = data.leaves.findIndex(l => l.id === id);
    if (leaveIndex > -1) {
      data.leaves[leaveIndex].status = status;
      data.leaves[leaveIndex].adminComment = adminComment;
      
      // Update balance if approved
      if (status === 'Approved') {
        const leave = data.leaves[leaveIndex];
        const user = data.users.find(u => u.id === leave.userId);
        if (user && user.balances) {
          const typeKey = leave.type.split(' ')[0].toLowerCase();
          const days = Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1;
          user.balances[typeKey] -= days;
          user.used[typeKey] += days;
        }
      }

      // Add Notification
      const leave = data.leaves[leaveIndex];
      data.notifications.unshift({
        id: Date.now(),
        userId: leave.userId,
        message: `Your ${leave.type} request was ${status}`,
        type: status === 'Approved' ? 'success' : 'error',
        read: false,
        time: 'Just now'
      });

      storageManager.saveData(data);
    }
  },

  // USERS
  getUsers: () => storageManager.getData().users,
  getUserById: (id) => storageManager.getData().users.find(u => u.id === id),

  // NOTIFICATIONS
  getNotifications: (userId) => storageManager.getData().notifications.filter(n => n.userId === userId),
  markAllAsRead: (userId) => {
    const data = storageManager.getData();
    data.notifications = data.notifications.map(n => n.userId === userId ? { ...n, read: true } : n);
    storageManager.saveData(data);
  }
};
