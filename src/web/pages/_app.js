import { useState, useEffect } from 'react';
import { wrapper } from 'redux/store';
import { Layout } from 'components/layout';
import { LayoutProvider } from 'components/layout/common';
import { LocalizationProvider } from '@mui/lab';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import Login from 'pages/login/index';
import { userAction } from 'redux/actions';
import { api, userServices } from 'services';
import 'react-toastify/dist/ReactToastify.css';
import 'styles/_common.scss';

toast.configure({});

function App({ Component, pageProps }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const { is_login } = useSelector(state => state.user);

  useEffect(() => {
    userServices.self().then(resp => {
      if (resp && resp.success) {
        let access_token = api.getCache('token');
        dispatch(userAction.login.success({ access_token }));
      }
      setLoading(false);
    });
  }, []);

  if (loading) return <p>Loading...</p>;
  if (!is_login) return <Login />;

  return (
    <LayoutProvider>
      <Layout>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Component {...pageProps} />
        </LocalizationProvider>
      </Layout>
    </LayoutProvider>
  );
}

export default wrapper.withRedux(App);
