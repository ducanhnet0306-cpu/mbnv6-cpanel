import { DEFAULT_MSG, MSG_TYPES } from 'utils';
import { userSegmentAction as seg } from 'redux/actions';

const initialState = {
    getDetail: { loading: false, detail: null },
    getSegmentHistory: { loading: false, data: [] },
    getTickets: { loading: false, data: [] },
    // POST /tickets — API tra {code: "success"|"error", message: "..."}
    createTicket: { loading: false, message: { ...DEFAULT_MSG } },
    // PATCH /tickets/{id} — API tra {code: "success"|"error", message: "..."}
    updateTicket: { loading: false, message: { ...DEFAULT_MSG } },
    // DELETE /tickets/{id} — API tra {code: "success"|"error", message: "..."}
    deleteTicket: { loading: false, message: { ...DEFAULT_MSG } }
};

function userSegmentReducer(state = initialState, action) {
    const resp = action.response || {};
    const error = action.error || { message: 'Co loi xay ra' };

    switch (action.type) {
        case seg.getDetail.REQUEST:
            return { ...state, getDetail: { loading: true, detail: null } };
        case seg.getDetail.SUCCESS:
            return { ...state, getDetail: { loading: false, detail: resp } };
        case seg.getDetail.FAILURE:
            return { ...state, getDetail: { loading: false, detail: null } };

        case seg.getSegmentHistory.REQUEST:
            return { ...state, getSegmentHistory: { loading: true, data: [] } };
        case seg.getSegmentHistory.SUCCESS:
            return { ...state, getSegmentHistory: { loading: false, data: resp.data || [] } };
        case seg.getSegmentHistory.FAILURE:
            return { ...state, getSegmentHistory: { loading: false, data: [] } };

        case seg.getTickets.REQUEST:
            return { ...state, getTickets: { loading: true, data: [] } };
        case seg.getTickets.SUCCESS:
            return { ...state, getTickets: { loading: false, data: resp.data || [] } };
        case seg.getTickets.FAILURE:
            return { ...state, getTickets: { loading: false, data: [] } };

        case seg.createTicket.REQUEST:
            return { ...state, createTicket: { loading: true, message: { ...DEFAULT_MSG } } };
        case seg.createTicket.SUCCESS:
            return {
                ...state,
                createTicket: {
                    loading: false,
                    message: {
                        type: resp.code === 'success' ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR,
                        content: resp.message || 'Tao ticket thanh cong'
                    }
                }
            };
        case seg.createTicket.FAILURE:
            return {
                ...state,
                createTicket: {
                    loading: false,
                    message: { type: MSG_TYPES.ERROR, content: error.message || 'Tao ticket that bai' }
                }
            };
        case seg.CLEAN_CREATE_TICKET:
            return { ...state, createTicket: { loading: false, message: { ...DEFAULT_MSG } } };

        case seg.updateTicket.REQUEST:
            return { ...state, updateTicket: { loading: true, message: { ...DEFAULT_MSG } } };
        case seg.updateTicket.SUCCESS:
            return {
                ...state,
                updateTicket: {
                    loading: false,
                    message: {
                        type: resp.code === 'success' ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR,
                        content: resp.message || 'Cap nhat ticket thanh cong'
                    }
                }
            };
        case seg.updateTicket.FAILURE:
            return {
                ...state,
                updateTicket: {
                    loading: false,
                    message: { type: MSG_TYPES.ERROR, content: error.message || 'Cap nhat ticket that bai' }
                }
            };
        case seg.CLEAN_UPDATE_TICKET:
            return { ...state, updateTicket: { loading: false, message: { ...DEFAULT_MSG } } };

        case seg.deleteTicket.REQUEST:
            return { ...state, deleteTicket: { loading: true, message: { ...DEFAULT_MSG } } };
        case seg.deleteTicket.SUCCESS:
            return {
                ...state,
                deleteTicket: {
                    loading: false,
                    message: {
                        type: resp.code === 'success' ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR,
                        content: resp.message || 'Xoa ticket thanh cong'
                    }
                }
            };
        case seg.deleteTicket.FAILURE:
            return {
                ...state,
                deleteTicket: {
                    loading: false,
                    message: { type: MSG_TYPES.ERROR, content: error.message || 'Xoa ticket that bai' }
                }
            };
        case seg.CLEAN_DELETE_TICKET:
            return { ...state, deleteTicket: { loading: false, message: { ...DEFAULT_MSG } } };

        default:
            return state;
    }
}

export default userSegmentReducer;
