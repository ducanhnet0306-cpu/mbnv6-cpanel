import ReviewClassified from 'components/classifieds/review';
import Head from 'next/head';
import { resources } from 'resources';

const ReviewClassifiedPage = () => {
  return (
    <>
      <Head>
        <title>{`${resources.classified.pageTitle} | ${resources.classified.reviewPageTitle}`}</title>
      </Head>

      <ReviewClassified />
    </>
  );
};

export default ReviewClassifiedPage;
