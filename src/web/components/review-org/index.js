import { BackdropLoading } from 'components/common';
import { BreadCrumb, Page, useLayoutContext } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import AttachmentInfo from './attachment-info';
import { useRouter } from 'next/router';
import {
  apiHelper,
  BlockOrgStatusId,
  FilterKeys,
  ReviewOrgSystableId
} from 'utils';
import { jobMediaService, orgServices } from 'services';
import { useGetJobConfig } from 'hooks';
import OrgInfo from './org-info';
import EmailInfo from './email-info';
import AuditInfo from './audit-info';
import { Alert, Stack } from '@mui/material';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import { storage } from 'services/storage';

const breadcrumbs = [
  { label: 'Xác minh tài khoản thuộc doanh nghiệp', uri: '/review-orgs' },
  { label: 'Chi tiết' }
];

export const getBlockOrgStatusColor = data => {
  switch (data.status_id) {
    // Chờ duyệt xác minh.
    case BlockOrgStatusId.wait_to_review:
      return '#9FB1B8';

    // Đã duyệt.
    case BlockOrgStatusId.approved:
      return '#078959';

    // Đang chờ bổ sung.
    case BlockOrgStatusId.rejected:
      return '#BF1D28';

    // Đang chờ xác thực.
    case BlockOrgStatusId.wait_to_verified:
      return '#FFC400';

    // Đã hủy liên kết.
    case BlockOrgStatusId.unlinked:
      return '#212325';

    default:
      return '';
  }
};

const ReviewOrg = () => {
  const router = useRouter();

  const { onScrollTop } = useLayoutContext();

  const { self } = useSelector(state => state.user);

  useGetJobConfig();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [rejectErrors, setRejectErrors] = useState({});

  const [deletedFiles, setDeletedFiles] = useState([]);

  const [disabledSubmit, setDisabledSubmit] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const orgInfoRef = useRef(null);
  const attachmentRef = useRef(null);
  const emailRef = useRef(null);

  const [isPartner, setIsPartner] = useState(false);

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
      setData({
        ...response,
        _v: new Date().getTime(),
        _id: id
      });
      setDeletedFiles([]);
      setDisabledSubmit(true);
      setIsPartner(response.org?.is_partner);
      onScrollTop();
    }

    setLoading(false);
  };

  const deleteFiles = async () => {
    if (deletedFiles.length > 0) {
      // Chỉ call api xóa, k cần check resp. Case xóa không được bỏ qua.
      const deleteFileTasks = deletedFiles.map(file => {
        if (file.id) {
          return jobMediaService.deleteById({ id: file.id, user_id: data.id });
        } else if (file.url) {
          return jobMediaService.deleteByUrl({ url: file.url });
        }
      });
      await Promise.all(deleteFileTasks);
      setDeletedFiles([]);
    }
  };

  const onSubmit = async () => {
    if (!hasEditRole) {
      toast.error('Bạn không có quyền sử dụng tính năng này');
      return;
    }

    if (!attachmentRef.current) {
      console.error('Không tạo được ref attachment');
      return;
    }

    if (!emailRef.current) {
      console.error('Không tạo được ref email');
      return;
    }

    setLoadingSubmit(true);

    let isOrgInfoValid = true;
    // Case view info sẽ k có ref và không cần validate.
    if (orgInfoRef.current) {
      isOrgInfoValid = await orgInfoRef.current.validateData();
    }

    const validateAttachmentTask = attachmentRef.current.validateData();
    const validateEmailTask = emailRef.current.validateData();

    const [isAttachmentValid, isEmailValid] = await Promise.all([
      validateAttachmentTask,
      validateEmailTask
    ]);

    const isDataValid = isOrgInfoValid && isAttachmentValid && isEmailValid;

    if (isDataValid) {
      // Case view info sẽ dùng lại data.org, edit info lấy từ RHF.
      let orgInfo = orgInfoRef.current?.getFormValues() || {
        org: { ...data.org }
      };

      orgInfo = {
        ...orgInfo,
        org: { ...orgInfo.org, is_partner: isPartner }
      };

      const attachmentData = attachmentRef.current.getFormValues();
      const emailData = emailRef.current.getFormValues();

      await deleteFiles();

      // Xóa xong file mới tiến hành update.
      const body = {
        ...orgInfo,
        ...attachmentData,
        ...emailData,
        recruiter_id: data.id
      };
      const { response, success } = await apiHelper(
        orgServices.submitReviewOrg,
        body
      );
      if (success) {
        toast.success(response.success_response?.message);
        getData(data.id);
      }
    }

    setLoadingSubmit(false);
  };

  const getList = params => apiHelper(orgServices.getList, params);

  /** Dựa vào bộ lọc ở localStorage tìm item tiếp theo của id hiện tại. */
  const onGetNext = async () => {
    if (!hasEditRole) {
      toast.error('Bạn không có quyền sử dụng tính năng này');
    }

    setLoading(true);

    const savedFilters = storage.getCache(FilterKeys.ReviewOrg);
    const { response, success } = await getList(savedFilters);

    if (response.items?.length === 0) {
      toast.error('Đã duyệt hết danh sách');
    }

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
          router.push({ pathname, query });
        } else {
          // Item cuối => next page.
          const newFilters = {
            ...savedFilters,
            offset: savedFilters.offset + 20
          };
          const nextPageResp = await getList(newFilters);

          if (nextPageResp.response.items?.length === 0) {
            toast.error('Đã duyệt hết danh sách');
          }

          if (nextPageResp.success && nextPageResp.response.items?.length > 0) {
            const pathname = router.pathname;
            const query = { id: nextPageResp.response.items[0].id };
            storage.setCache(FilterKeys.ReviewOrg, newFilters);
            router.push({ pathname, query });
          }
        }
      } else {
        // Không tìm thấy trong danh sách -> bị ẩn đi rồi nên duyệt từ đầu danh sách.
        const pathname = router.pathname;
        const query = { id: response.items[0].id };
        router.push({ pathname, query });
      }
    }

    setLoading(false);
  };

  const onDeleteFile = file => setDeletedFiles([...deletedFiles, file]);

  const infoRejectErrors = rejectErrors[ReviewOrgSystableId.Info];
  const attachmentRejectErrors = rejectErrors[ReviewOrgSystableId.Attachment];
  const emailRejectErrors = rejectErrors[ReviewOrgSystableId.Email];

  const hasOrg = data?.org && Object.keys(data.org).length > 0;

  return (
    <>
      <Head>
        <title>Doanh nghiệp chờ duyệt | Xác minh</title>
      </Head>

      <BackdropLoading loading={loading || loadingSubmit} />

      <Page BreadcrumbRender={<BreadCrumb options={breadcrumbs} />}>
        {hasOrg && (
          <Stack spacing={3}>
            <OrgInfo
              data={data}
              rejectErrors={infoRejectErrors || []}
              ref={orgInfoRef}
              onDeleteFile={onDeleteFile}
              setDisabledSubmit={setDisabledSubmit}
            />

            <AttachmentInfo
              data={data}
              rejectErrors={attachmentRejectErrors || []}
              ref={attachmentRef}
              onDeleteFile={onDeleteFile}
              setDisabledSubmit={setDisabledSubmit}
            />

            <EmailInfo
              data={data}
              rejectErrors={emailRejectErrors || []}
              ref={emailRef}
              setDisabledSubmit={setDisabledSubmit}
            />

            <AuditInfo
              data={data}
              onSubmit={onSubmit}
              onGetNext={onGetNext}
              disabledSubmit={disabledSubmit}
              loadingSubmit={loadingSubmit}
              setIsPartner={setIsPartner}
              setDisabledSubmit={setDisabledSubmit}
              isPartner={isPartner}
            />
          </Stack>
        )}

        {!loading && !hasOrg && (
          <Alert severity="error">Không có dữ liệu</Alert>
        )}
      </Page>
    </>
  );
};

export default ReviewOrg;
