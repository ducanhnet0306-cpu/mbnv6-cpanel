import { END } from 'redux-saga'
import { wrapper } from '../redux/store'
import '../styles/_common.scss'

function App({ Component, pageProps }) {
  return <Component {...pageProps} />
}

// App.getInitialProps = wrapper.getInitialAppProps(appContext => async ({ Component, ctx }) => {
//   let pageProps = {};
//   if (Component.getInitialProps) {
//     pageProps = await Component.getInitialProps(ctx);
//   }

//   return { pageProps };
// })

export default wrapper.withRedux(App)