import { Stack } from '@mui/material';
import { BackdropLoading, CustomButton } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import SeoFAQ from 'components/seo-faqs';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { seoFAQAction } from 'redux/actions';
import { MSG_TYPES, parseHashLocation } from 'utils';

const seoFAQTemplate = {
  seo_template_id: 0,
  seo_id: 0,
  question: '',
  answer: '',
  macros: '',
  sort: 1
};

const SeoFAQs = () => {
  const dispatch = useDispatch();

  const { getSeoFAQs, modifySeoFAQ, deleteSeoFAQ } = useSelector(
    state => state.seoFAQ
  );

  const [seoTemplateId, setSeoTemplateId] = useState(null);
  const [seoId, setSeoId] = useState(null);
  const [faqs, setFAQs] = useState([]);

  useEffect(() => {
    return () => dispatch(seoFAQAction.reset());
  }, []);

  useEffect(() => {
    if (location.hash) {
      const { seo_template_id, seo_id } = parseHashLocation(location.hash);
      // Ưu tiên seo_template_id
      if (seo_template_id > 0) {
        setSeoTemplateId(seo_template_id);
      } else if (seo_id > 0) {
        setSeoId(seo_id);
      }
    }
  }, [location.hash]);

  useEffect(() => {
    onGetSeoFAQs();
  }, [seoTemplateId, seoId]);

  useEffect(() => {
    if (getSeoFAQs.loading === false) {
      setFAQs(getSeoFAQs.faqs);
    }
  }, [getSeoFAQs]);

  useEffect(() => {
    if (modifySeoFAQ.loading === false) {
      const { type, content } = modifySeoFAQ.message;
      if (content) {
        toast(content, { type });
      }

      if (type === MSG_TYPES.SUCCESS) {
        onGetSeoFAQs();
      }
    }
  }, [modifySeoFAQ]);

  useEffect(() => {
    if (deleteSeoFAQ.loading === false) {
      const { type, content } = deleteSeoFAQ.message;
      if (content) {
        toast(content, { type });
      }

      if (type === MSG_TYPES.SUCCESS) {
        onGetSeoFAQs();
      }
    }
  }, [deleteSeoFAQ]);

  const onGetSeoFAQs = () => {
    if (seoTemplateId > 0) {
      const seo_template_id = seoTemplateId;
      dispatch(seoFAQAction.getSeoFAQs.request({ seo_template_id }));
    } else if (seoId > 0) {
      dispatch(seoFAQAction.getSeoFAQs.request({ seo_id: seoId }));
    }
  };

  const onAdd = () => {
    const newFAQ = {
      ...seoFAQTemplate,
      seo_template_id: seoTemplateId,
      seo_id: seoId
    };
    setFAQs([...faqs, newFAQ]);
  };

  const onDelete = index => {
    const newFAQs = [...faqs];
    newFAQs.splice(index, 1);
    setFAQs(newFAQs);
  };

  const onFAQChange = (index, data) => {
    const newFAQs = [...faqs];
    newFAQs[index] = data;
    setFAQs(newFAQs);
  };

  const loading =
    getSeoFAQs.loading || modifySeoFAQ.loading || deleteSeoFAQ.loading;

  return (
    <>
      <Head>
        <title>Seo FAQ</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              {
                label:
                  seoTemplateId > 0
                    ? 'Title/Description'
                    : seoId > 0
                    ? 'Danh sách SEO'
                    : ''
              },
              { label: 'Seo FAQ' }
            ]}
          />
        }
      >
        <Stack spacing={3}>
          {faqs.map((faq, index) => (
            <SeoFAQ
              key={faq.id || 'index' + index}
              data={faq}
              index={index}
              onDelete={onDelete}
              onChange={onFAQChange}
            />
          ))}

          <CustomButton
            content="Thêm mới"
            onClick={onAdd}
            theme="buttonCreateSm"
          />
        </Stack>
      </Page>
    </>
  );
};

export default SeoFAQs;
