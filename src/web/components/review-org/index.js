import { BackdropLoading } from 'components/common';
import { BreadCrumb, Page, useLayoutContext } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import AttachmentInfo from './attachment-info';
import { useRouter } from 'next/router';
import { apiHelper, parseHashLocation, ReviewOrgSystableId } from 'utils';
import { jobMediaService, orgServices } from 'services';
import { useGetJobConfig } from 'hooks';
import OrgInfo from './org-info';
import EmailInfo from './email-info';
import AuditInfo from './audit-info';
import { Stack } from '@mui/material';
import { stringify } from 'query-string';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';

const breadcrumbs = [
  { label: 'Xác minh tài khoản thuộc doanh nghiệp', uri: '/review-orgs' },
  { label: 'Chi tiết' }
];

const ReviewOrg = () => {
  const router = useRouter();

  const { onScrollTop } = useLayoutContext();

  const { self } = useSelector(state => state.user);

  useGetJobConfig();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [rejectErrors, setRejectErrors] = useState({});

  const [deletedFiles, setDeletedFiles] = useState([]);

  const attachmentRef = useRef(null);
  const emailRef = useRef(null);

  const hasEditRole = self?.is_operator === true;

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
      null,
      { toastIfError: false }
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
      setDeletedFiles([]);

      onScrollTop();
    }

    setLoading(false);
  };

  const onReviewInfo = async reviewData => {
    if (!hasEditRole) {
      toast.error('Bạn không có quyền sử dụng tính năng này');
    }

    const body = { ...reviewData, id: data.id };
    const { success, response } = await apiHelper(
      orgServices.submitReviewInfo,
      body
    );
    if (success) {
      getData(data.id);

      if (response.success_response?.message) {
        toast.success(response.success_response.message);
      }
    }
  };

  const deleteFiles = async () => {
    if (deletedFiles.length > 0) {
      // Chỉ call api xóa, k cần check resp. Case xóa không được bỏ qua.
      const deleteFileTasks = deletedFiles.map(file =>
        apiHelper(
          jobMediaService.deleteById,
          { id: file.id, user_id: data.id },
          { toastIfError: false }
        )
      );
      await Promise.all(deleteFileTasks);
      setDeletedFiles([]);
    }
  };

  const onSubmitReviewLevel = async () => {
    if (!hasEditRole) {
      toast.error('Bạn không có quyền sử dụng tính năng này');
    }

    if (!attachmentRef.current || !emailRef.current) {
      console.error('Không tạo được ref attachment hoặc email');
      return;
    }

    const validateAttachmentTask = attachmentRef.current.validateData();
    const validateEmailTask = emailRef.current.validateData();

    const [isAttachmentValid, isEmailValid] = await Promise.all([
      validateAttachmentTask,
      validateEmailTask
    ]);

    let isDataValid = true;
    let attachmentData = {};
    let emailData = {};
    if (isAttachmentValid) {
      attachmentData = attachmentRef.current.getFormValues();
    } else {
      isDataValid = false;
    }

    if (isEmailValid) {
      emailData = emailRef.current.getFormValues();
    } else {
      isDataValid = false;
    }

    if (isDataValid) {
      await deleteFiles();

      // Xóa xong file mới tiến hành update.
      const body = { ...attachmentData, ...emailData, id: data.id };
      const { success } = await apiHelper(orgServices.submitReviewLevel, body, {
        toastIfSuccess: true
      });
      if (success) {
        getData(data.id);
      }
    }
  };

  const getList = params => apiHelper(orgServices.getList, params);

  /** Dựa vào hash tìm item tiếp theo của id hiện tại. */
  const onGetNext = async () => {
    if (!hasEditRole) {
      toast.error('Bạn không có quyền sử dụng tính năng này');
    }

    setLoading(true);

    const hashAsString = location.hash;
    const hash = parseHashLocation(hashAsString, ['keyword']);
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

  const onDeleteFile = file => setDeletedFiles([...deletedFiles, file]);

  const pushNext = data => router.push(data);

  const infoRejectErrors = rejectErrors[ReviewOrgSystableId.Info];
  const attachmentRejectErrors = rejectErrors[ReviewOrgSystableId.Attachment];
  const emailRejectErrors = rejectErrors[ReviewOrgSystableId.Email];

  return (
    <>
      <Head>
        <title>Doanh nghiệp chờ duyệt | Xác minh</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={breadcrumbs} />}>
        {data && Object.keys(data).length > 0 && (
          <Stack spacing={3}>
            <OrgInfo
              data={data}
              onSubmit={onReviewInfo}
              rejectErrors={infoRejectErrors || []}
            />

            <AttachmentInfo
              data={data}
              rejectErrors={attachmentRejectErrors || []}
              ref={attachmentRef}
              onDeleteFile={onDeleteFile}
            />

            <EmailInfo
              data={data}
              rejectErrors={emailRejectErrors || []}
              ref={emailRef}
            />

            <AuditInfo
              data={data}
              onSubmitReview={onSubmitReviewLevel}
              onGetNext={onGetNext}
            />
          </Stack>
        )}
      </Page>
    </>
  );
};

export default ReviewOrg;
