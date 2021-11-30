import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/router';

let count = 0;
const Test = () => {
  console.log(count++);
  const router = useRouter();
  useEffect(() => {
    const handleRouteChange = (url, { shallow }) => {
      console.log(
        `App is changing to ${url} ${
          shallow ? 'with' : 'without'
        } shallow routing`
      );
    };

    router.events.on('hashChangeStart', handleRouteChange);

    return () => {
      router.events.off('hashChangeStart', handleRouteChange);
    };
  }, [router.events]);

  return (
    <>
      <button
        onClick={() => {
          router.push(
            {
              pathname: '/test',
              hash: `id=${1}`
            },
            null,
            { shallow: true }
          );
        }}
      >
        {' '}
        Link 1
      </button>

      <button
        onClick={() => {
          router.push(
            {
              pathname: '/test',
              hash: `id=${2}`
            },
            null,
            { shallow: true }
          );
        }}
      >
        {' '}
        Link 2
      </button>
    </>
  );
};

export default Test;
