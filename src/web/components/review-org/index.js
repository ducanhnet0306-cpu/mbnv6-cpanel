import { BackdropLoading } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import AttachmentInfo from './attachment-info';
import { useRouter } from 'next/router';
import { apiHelper, ReviewOrgSystableId } from 'utils';
import { orgServices } from 'services';
import { useGetJobConfig } from 'hooks';
import OrgInfo from './org-info';

const breadcrumbs = [
  { label: 'Doanh nghiệp chờ duyệt', uri: '/review-orgs' },
  { label: 'Xác minh doanh nghiệp' }
];

const ReviewOrg = () => {
  const router = useRouter();

  useGetJobConfig();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [reviewErrors, setReviewErrors] = useState([]);

  useEffect(() => {
    if (!router.isReady) return;

    const id = +router.query.id;
    if (id > 0) {
      getData(id);
    }
  }, [router]);

  useEffect(() => {
    getReviewErrors();
  }, []);

  const getReviewErrors = async () => {
    const { response, success } = await apiHelper(
      orgServices.getReviewErrors,
      null
    );
    console.log('response :>> ', response);
    if (success) {
      setReviewErrors(response);
    }
  };

  const getData = async id => {
    setLoading(true);

    const { response, success } = await apiHelper(orgServices.getById, { id });
    if (success) {
      setData(response);
    }

    setLoading(false);
  };

  const onSubmitInfo = async data => {
    console.log('onSubmitInfo data :>> ', data);
    const { success } = await apiHelper(orgServices.updateInfo, data, {
      toastIfSuccess: true
    });
    if (success) {
      getData(data.id);
    }
  };

  const infoReviewError = reviewErrors.find(
    i => i.systable_id === ReviewOrgSystableId.Info
  );

  return (
    <>
      <Head>
        <title>Doanh nghiệp chờ duyệt | Xác minh</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={breadcrumbs} />}>
        {data && Object.keys(data).length > 0 && (
          <>
            <OrgInfo
              data={data.org}
              onSubmit={onSubmitInfo}
              reviewErrors={infoReviewError?.items}
            />
            <AttachmentInfo data={data} />
          </>
        )}
      </Page>
    </>
  );
};

export default ReviewOrg;
