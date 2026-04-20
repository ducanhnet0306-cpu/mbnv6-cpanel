import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const userSegmentServices = {
    getDetail: p => usePrivateApi().get(`user-segments/${p.id}/detail`),
    getSegmentHistory: p => usePrivateApi().get(`user-segments/${p.id}/segment-history`),
    getTickets: p => usePrivateApi().get(`user-segments/${p.id}/tickets`),
    createTicket: p => usePrivateApi().post(`user-segments/${p.id}/tickets`, p),
    deleteTicket: p => usePrivateApi().patch(`/tickets/${p.ticketId}`, p),
};
