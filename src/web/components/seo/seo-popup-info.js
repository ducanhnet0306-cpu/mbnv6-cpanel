import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack
} from '@mui/material';
import { CustomButton, LabelWrapper } from 'components/common';
import { useGetCityName, useGetUsernameById } from 'hooks';
import { useGetCategoryName } from 'hooks/use-get-category-name';
import { Check, CheckBoxOutlineBlank } from '@mui/icons-material';
import { formatDateTime } from 'utils';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { seoAction } from 'redux/actions';

const CheckboxValue = ({ title, checked }) => {
  const icon = checked ? (
    <Check fontSize="medium" color="success" />
  ) : (
    <CheckBoxOutlineBlank fontSize="small" color="disabled" />
  );

  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <LabelWrapper>{title}:</LabelWrapper>
      {icon}
    </div>
  );
};

const SeoPopupInfo = ({ open, onClose, id }) => {
  const dispatch = useDispatch();

  const getCityName = useGetCityName();
  const getCategoryName = useGetCategoryName();
  const getUserName = useGetUsernameById();

  const {
    getSeo: { message, result: seo }
  } = useSelector(state => state.seo);

  useEffect(() => {
    if (id > 0) {
      dispatch(seoAction.getSeo.request({ id }));
    }
  }, [id]);

  useEffect(() => {
    const { type, content } = message;
    if (content) {
      toast(content, { type });
      dispatch(seoAction.clearGetSeoMessage());
    }
  }, [message]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>Thông tin</DialogTitle>

      <DialogContent>
        {seo && (
          <Stack gap={2} p={3}>
            <div>
              <LabelWrapper>page_id:</LabelWrapper>
              {seo.page_id}
            </div>

            <div>
              <LabelWrapper>category_id:</LabelWrapper>
              {getCategoryName(seo.category_id)}
            </div>

            <div>
              <LabelWrapper>city_id:</LabelWrapper>
              {getCityName(seo.city_id)}
            </div>

            <div>
              <LabelWrapper>district_id:</LabelWrapper>
              {seo.district_id > 0 && getCityName(seo.district_id)}
            </div>

            <div>
              <LabelWrapper>refer_type_id:</LabelWrapper>
              {seo.refer_type_id}
            </div>

            <div>
              <LabelWrapper>refer_id:</LabelWrapper>
              {seo.refer_id}
            </div>

            <div>
              <LabelWrapper>seo_template_id:</LabelWrapper>
              {seo.seo_template_id}
            </div>

            <div>
              <LabelWrapper>seo_type_id:</LabelWrapper>
              {seo.seo_type_id}
            </div>

            <div>
              <LabelWrapper>url:</LabelWrapper>
              {seo.url}
            </div>

            <div>
              <LabelWrapper>hash_url:</LabelWrapper>
              {seo.hash_url}
            </div>

            <div>
              <LabelWrapper>name:</LabelWrapper>
              {seo.name}
            </div>

            <div>
              <LabelWrapper>anchor_text:</LabelWrapper>
              {seo.anchor_text}
            </div>

            <div>
              <LabelWrapper>suggests:</LabelWrapper>
              {seo.suggests?.join(',')}
            </div>

            <div>
              <LabelWrapper>breadcrumb:</LabelWrapper>
              {seo.breadcrumb}
            </div>

            <div>
              <LabelWrapper>title:</LabelWrapper>
              {seo.title}
            </div>

            <div>
              <LabelWrapper>head_title:</LabelWrapper>
              {seo.head_title}
            </div>

            <div>
              <LabelWrapper>keyword:</LabelWrapper>
              {seo.keyword}
            </div>

            <div>
              <LabelWrapper>description:</LabelWrapper>
              {seo.description}
            </div>

            <div>
              <LabelWrapper>footer:</LabelWrapper>
              {seo.footer}
            </div>

            <div>
              <LabelWrapper>og_image:</LabelWrapper>
              {seo.og_image}
            </div>

            <div>
              <LabelWrapper>canonical:</LabelWrapper>
              {seo.canonical}
            </div>

            <div>
              <LabelWrapper>seo_template_data:</LabelWrapper>
              {seo.seo_template_data}
            </div>

            <div>
              <LabelWrapper>filter:</LabelWrapper>
              {seo.filter}
            </div>

            <div>
              <LabelWrapper>weight:</LabelWrapper>
              {seo.weight}
            </div>

            <CheckboxValue title="publish" checked={seo.publish} />

            <CheckboxValue title="is_inherited" checked={seo.is_inherited} />

            <CheckboxValue title="is_auto" checked={seo.is_auto} />

            <CheckboxValue title="is_approved" checked={seo.is_approved} />

            <div>
              <LabelWrapper>approved_by:</LabelWrapper>
              {getUserName(seo.approved_by)}
            </div>

            <div>
              <LabelWrapper>approved_at:</LabelWrapper>
              {formatDateTime(seo.approved_at)}
            </div>

            <div>
              <LabelWrapper>created_by:</LabelWrapper>
              {getUserName(seo.created_by)}
            </div>

            <div>
              <LabelWrapper>updated_by:</LabelWrapper>
              {getUserName(seo.updated_by)}
            </div>

            <div>
              <LabelWrapper>generated_at:</LabelWrapper>
              {formatDateTime(seo.generated_at)}
            </div>

            <div>
              <LabelWrapper>created:</LabelWrapper>
              {formatDateTime(seo.created)}
            </div>

            <div>
              <LabelWrapper>updated:</LabelWrapper>
              {formatDateTime(seo.updated)}
            </div>

            <div>
              <LabelWrapper>category_ids:</LabelWrapper>
              {seo.category_ids}
            </div>

            <CheckboxValue title="popular" checked={seo.popular} />

            <div>
              <LabelWrapper>sort:</LabelWrapper>
              {seo.sort}
            </div>

            <CheckboxValue title="is_changed" checked={seo.is_changed} />

            <CheckboxValue title="is_indexed" checked={seo.is_indexed} />

            <div>
              <LabelWrapper>category_code:</LabelWrapper>
              {seo.category_code}
            </div>

            <div>
              <LabelWrapper>total:</LabelWrapper>
              {seo.total}
            </div>

            <div>
              <LabelWrapper>sitemap_id:</LabelWrapper>
              {seo.sitemap_id}
            </div>

            <CheckboxValue title="sitemap_index" checked={seo.sitemap_index} />

            <div>
              <LabelWrapper>sitemap_last_mod:</LabelWrapper>
              {formatDateTime(seo.sitemap_last_mod)}
            </div>

            <div>
              <LabelWrapper>sitemap_process_next:</LabelWrapper>
              {formatDateTime(seo.sitemap_process_next)}
            </div>

            <div>
              <LabelWrapper>sitemap_process_data:</LabelWrapper>
              {seo.sitemap_process_data}
            </div>

            <div>
              <LabelWrapper>sitemap_changefreq:</LabelWrapper>
              {seo.sitemap_changefreq}
            </div>

            <div>
              <LabelWrapper>sitemap_priority:</LabelWrapper>
              {seo.sitemap_priority}
            </div>

            <div>
              <LabelWrapper>sitemap_sort:</LabelWrapper>
              {seo.sitemap_sort}
            </div>

            <div>
              <LabelWrapper>redirects:</LabelWrapper>
              {seo.redirects}
            </div>
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        <CustomButton content="Đóng" onClick={onClose} />
      </DialogActions>
    </Dialog>
  );
};

export default SeoPopupInfo;
