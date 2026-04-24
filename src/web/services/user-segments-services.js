import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const userSegmentsServices = {
  getUserSegments: p => usePrivateApi().get(`usersegments?${stringify(p)}`),
  getUserSegmentsFilters: () => usePrivateApi().get(`usersegments/filters`),
  getReportFilters: () => usePrivateApi().get(`usersegments/report-filters`),
  getReportSegments: p =>
    usePrivateApi().get(`usersegments/report-segments?${stringify(p)}`),
  getReportSegmentTransition: p =>
    usePrivateApi().get(
      `usersegments/report-segment-transition?${stringify(p)}`
    ),
  getDetail: p => usePrivateApi().get(`usersegments/${p.id}/detail`),
  getSegmentHistory: p =>
    usePrivateApi().get(`usersegments/${p.id}/segment-history`),
  getTickets: p => usePrivateApi().get(`usersegments/${p.id}/tickets`),
  getTicketDetail: p => usePrivateApi().get(`tickets/${p.ticketId}`),
  getTicketConfigures: () => usePrivateApi().get(`tickets/configures`),
  createTicket: p => {
    const { id, ...body } = p;
    // rename ticket_type → type for API contract
    const { ticket_type, ...rest } = body;
    return usePrivateApi().post(`usersegments/${id}/tickets`, {
      ...rest,
      type: ticket_type,
      check: 1
    });
  },
  deleteTicket: p =>
    usePrivateApi().patch(`tickets/${p.ticketId}`, {
      status: 'close',
      is_delete: true
    }),
  updateTicket: p => {
    const { ticketId, status, hashtags } = p;
    return usePrivateApi().patch(`tickets/${ticketId}`, { status, hashtags });
  }
};
