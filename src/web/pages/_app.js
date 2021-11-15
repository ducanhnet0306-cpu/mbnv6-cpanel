import { wrapper } from '../redux/store';
import { Layout } from '../components/layout';
import '../styles/_common.scss';

function App({ Component, pageProps }) {
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}

// App.getInitialProps = wrapper.getInitialAppProps(appContext => async ({ Component, ctx }) => {
//   let pageProps = {};
//   if (Component.getInitialProps) {
//     pageProps = await Component.getInitialProps(ctx);
//   }

//   return { pageProps };
// })

export default wrapper.withRedux(App);
