import { wrapper } from 'redux/store';
import { Layout } from 'components/layout';
import { LayoutProvider } from 'components/layout/common';
import { LocalizationProvider } from '@mui/lab';
import { ToastContainer, toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import Login from 'pages/login/index';
import 'react-toastify/dist/ReactToastify.css';
import 'styles/_common.scss';

// toast.configure({});

function App({ Component, pageProps }) {
  const { is_login } = useSelector(state => state.user);

  return (
    <LayoutProvider>
      <ToastContainer />

      {is_login && (
        <Layout>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Component {...pageProps} />
          </LocalizationProvider>
        </Layout>
      )}
      {!is_login && <Login />}
    </LayoutProvider>
  );
}

export default wrapper.withRedux(App);
