import { useState, useEffect } from 'react';
import { wrapper } from 'redux/store';
import { Layout } from 'components/layout';
import { LayoutProvider } from 'components/layout/common';
import { LocalizationProvider } from '@mui/lab';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import Login from 'pages/login';
// import 'react-toastify/dist/ReactToastify.css';
import 'styles/_common.scss';
import { api, menuServices, userServices } from 'services';
import { menuAction, userAction } from 'redux/actions';
import { Backdrop, CircularProgress } from '@mui/material';
import ToastifyStyle from 'styles/toastify';

toast.configure({});

function App({ Component, pageProps }) {
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(true);

  const { is_login } = useSelector(state => state.user);

  useEffect(() => {
    userServices.validToken().then(async resp => {
      if (resp && resp.success) {
        let token = api.getCache('token');
        dispatch(userAction.login.success({ token }));
        dispatch(userAction.self.success(null, resp.response));
        // Get compact cpanels.
        const { response, success } = await userServices.compactCpanels();
        const getMenu = await menuServices.getMenuCpanelSelf();

        if (success) {
          dispatch(userAction.compactCpanels.success(null, response));
        }

        dispatch(menuAction.getMenuCpanelSelf.success(null, getMenu.response));
      } else {
        api.removeCache('token');
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <Backdrop
        sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    );
  }

  if (!is_login) {
    return (
      <>
        <ToastifyStyle />
        <Login />
      </>
    );
  }

  return (
    <>
      <ToastifyStyle />

      <LayoutProvider>
        <Layout>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Component {...pageProps} />
          </LocalizationProvider>
        </Layout>
      </LayoutProvider>
    </>
  );
}

export default wrapper.withRedux(App);
