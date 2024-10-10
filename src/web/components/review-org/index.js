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
import EmailInfo from './email-info';

const breadcrumbs = [
  { label: 'Doanh nghiệp chờ duyệt', uri: '/review-orgs' },
  { label: 'Xác minh doanh nghiệp' }
];

const ReviewOrg = () => {
  const router = useRouter();

  useGetJobConfig();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [rejectErrors, setRejectErrors] = useState([]);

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
    if (success) {
      setRejectErrors(response);
    }
  };

  const getData = async id => {
    setLoading(true);

    const { response, success } = await apiHelper(orgServices.getById, { id });
    if (success) {
      setData({ ...response });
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

  const infoRejectErrors = rejectErrors.find(
    i => i.systable_id === ReviewOrgSystableId.Info
  );
  const attachmentRejectErrors = rejectErrors.find(
    i => i.systable_id === ReviewOrgSystableId.Attachment
  );
  const emailRejectErrors = rejectErrors.find(
    i => i.systable_id === ReviewOrgSystableId.Email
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
              data={data}
              onSubmit={onSubmitInfo}
              rejectErrors={infoRejectErrors?.items || []}
            />
            <AttachmentInfo
              data={data}
              rejectErrors={attachmentRejectErrors?.items || []}
            />

            <EmailInfo
              data={data}
              rejectErrors={emailRejectErrors?.items || []}
            />
          </>
        )}
      </Page>
    </>
  );
};

export default ReviewOrg;
