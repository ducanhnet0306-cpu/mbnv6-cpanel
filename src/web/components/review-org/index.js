import { BackdropLoading } from 'components/common';
import { BreadCrumb, Page, useLayoutContext } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import AttachmentInfo from './attachment-info';
import { useRouter } from 'next/router';
import { apiHelper, parseHashLocation, ReviewOrgSystableId } from 'utils';
import { orgServices } from 'services';
import { useGetJobConfig } from 'hooks';
import OrgInfo from './org-info';
import EmailInfo from './email-info';
import AuditInfo from './audit-info';
import { Stack } from '@mui/material';
import { stringify } from 'query-string';

const breadcrumbs = [
  { label: 'Doanh nghiệp chờ duyệt', uri: '/review-orgs' },
  { label: 'Xác minh doanh nghiệp' }
];

const ReviewOrg = () => {
  const router = useRouter();

  const { onScrollTop } = useLayoutContext();

  useGetJobConfig();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [rejectErrors, setRejectErrors] = useState([]);

  const attachmentRef = useRef(null);
  const emailRef = useRef(null);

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

      onScrollTop();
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

  const onSubmitReview = async () => {
    if (!attachmentRef.current || !emailRef.current) {
      console.error('Không tạo được ref attachment hoặc email');
      return;
    }

    let isDataValid = true;
    const data = {};
    if (await attachmentRef.current.validateData()) {
      data.attachments = attachmentRef.current.getFormValues();
    } else {
      isDataValid = false;
    }

    if (await emailRef.current.validateData()) {
      data.email = emailRef.current.getFormValues();
    } else {
      isDataValid = false;
    }

    console.log('data ref:>> ', data);
    if (isDataValid) {
      const { response, success } = await apiHelper(
        orgServices.submitReview,
        data,
        { toastIfSuccess: true }
      );
      if (success) {
        onGetNext();
      }
    }
  };

  const getList = params => apiHelper(orgServices.getList, params);

  /** Dựa vào hash tìm item tiếp theo của id hiện tại. */
  const onGetNext = async () => {
    setLoading(true);

    const hashAsString = location.hash;
    const hash = parseHashLocation(hashAsString);
    const { response, success } = await getList(hash);
    if (success && response.items?.length > 0) {
      const id = data.id;
      const currentIndex = response.items.findIndex(i => i.id === id);

      // Tìm thấy trong danh sách -> xử lí next item.
      if (currentIndex >= 0) {
        // K phải phần tử cuối -> next item.
        if (currentIndex < response.items.length - 1) {
          const nextItem = response.items[currentIndex + 1];
          const pathname = router.pathname;
          const query = { id: nextItem.id };
          pushNext({ pathname, hash: hashAsString, query });
        } else {
          // Item cuối => next page.
          const newHash = { ...hash, offset: hash.offset + 20 };
          const nextPageResp = await getList(newHash);
          if (nextPageResp.success && nextPageResp.response.items?.length > 0) {
            const pathname = router.pathname;
            const query = { id: nextPageResp.response.items[0].id };
            pushNext({ pathname, hash: stringify(newHash), query });
          }
        }
      } else {
        // Không tìm thấy trong danh sách theo hash từ listing -> bị ẩn đi rồi nên duyệt từ đầu danh sách.
        const pathname = router.pathname;
        const query = { id: response.items[0].id };
        pushNext({ pathname, hash: hashAsString, query });
      }
    }

    setLoading(false);
  };

  const pushNext = data => router.push(data);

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
          <Stack spacing={2}>
            <OrgInfo
              data={data}
              onSubmit={onSubmitInfo}
              rejectErrors={infoRejectErrors?.items || []}
            />

            <AttachmentInfo
              data={data}
              rejectErrors={attachmentRejectErrors?.items || []}
              ref={attachmentRef}
            />

            <EmailInfo
              data={data}
              rejectErrors={emailRejectErrors?.items || []}
              ref={emailRef}
            />

            <AuditInfo
              data={data}
              onSubmitReview={onSubmitReview}
              onGetNext={onGetNext}
            />
          </Stack>
        )}
      </Page>
    </>
  );
};

export default ReviewOrg;
