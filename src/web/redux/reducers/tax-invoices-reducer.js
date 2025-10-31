import { taxInvoicesAction } from 'redux/actions';

const initialState = {
  products: { list: [], loading: false }
};

function taxInvoiceReducer(state = initialState, action) {
  let { type, response } = action;
  switch (type) {
    case taxInvoicesAction.getProducts.REQUEST:
      return {
        ...state,
        products: { list: [], loading: true }
      };
    case taxInvoicesAction.getProducts.SUCCESS: {
      const listing = response?.map((item, index) => ({
        ...item,
        index: index + 1
      }));
      return {
        ...state,
        products: {
          list: listing,
          loading: false
        }
      };
    }
    case taxInvoicesAction.getProducts.FAILURE: {
      return {
        ...state,
        products: {
          ...initialState.products
        }
      };
    }

    default:
      return state;
  }
}
export default taxInvoiceReducer;
