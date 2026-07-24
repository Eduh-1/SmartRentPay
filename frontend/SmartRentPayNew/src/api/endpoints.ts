// src/api/endpoints.ts

export const endpoints = {
  auth: {
    login: "/api/token/",
    refresh: "/api/token/refresh/",
    me: "/api/accounts/users/me/",
  },

  accounts: {
    users: "/api/accounts/users/",
  },

  properties: {
    // ✅ router.register(r"properties", ...) in properties/urls.py
    list: "/api/properties/properties/",
    detail: (id: string | number) => `/api/properties/properties/${id}/`,
    // ✅ router.register(r"units", ...)
    units: "/api/properties/units/",
    // ✅ router.register(r"maintenance", ...)
    maintenance: "/api/properties/maintenance/",
  },

  leases: {
    // ✅ From logs, /api/leases/ works (router might be registered with empty string)
    // If you need the exact router path, but keep as is for now.
    list: "/api/leases/",
    my: "/api/leases/my-apartment/",        // custom action in LeaseViewSet
  },

  payments: {
    list: "/api/payments/",
    detail: (id: string | number) => `/api/payments/${id}/`,
    mpesaPay: "/api/payments/mpesa-pay/",
    payRent: "/api/payments/pay-rent/",
    callback: "/api/payments/callback/",    // M-Pesa callback (usually POST)
  },

 notifications: {
  list: "/api/notifications/",
  unread: "/api/notifications/unread_count/",
  markAllRead: "/api/notifications/mark_all_read/", // if backend implements it
 },
  chat: {
  rooms: "/api/chat/rooms/",
  messages: (roomId: string | number) => `/api/chat/rooms/${roomId}/messages/`,
 },

  reviews: {
    list: "/api/reviews/",
  },

  dashboard: {
    main: "/api/dashboard/",
  },

  analytics: {
    main: "/api/analytics/",
  },
};