import { Chip, Divider, Stack, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { resources } from 'resources';
import styled from 'styled-components';

const EditLink = styled.span`
  margin-left: auto;
  color: #084ab9;
  text-decoration: underline;
  cursor: pointer;
  text-underline-offset: 3px;
`;

const Avatar = styled.img`
  border-radius: 50%;
  width: 80px;
  height: 80px;
`;

const DescriptionWrapper = styled.div`
  .label {
    color: #808089;
    font-size: 14px;
    line-height: 21px;
  }

  .value {
    color: #000;
    font-size: 16px;
    line-height: 24px;
  }
`;

const Description = ({ label, value }) => (
  <DescriptionWrapper>
    <div className="label">{label}</div>
    <div className="value">{value}</div>
  </DescriptionWrapper>
);

const ViewOrgInfo = ({ data, onEdit }) => {
  const { jobConfig } = useSelector(s => s.common);
  const { self } = useSelector(state => state.user);

  const { org } = data;

  const hasEditRole = self?.is_operator === true;

  const orgSize =
    jobConfig.org_sizes?.find(i => i.id === org.org_size)?.name || '';
  const orgIndustries = org.industry_ids
    ? jobConfig.org_industries
        ?.filter(i => org.industry_ids.includes(i.id))
        .map(i => i.name) || []
    : [];
  const orgIndustriesDisplay = orgIndustries.join(', ');

  return (
    <Stack spacing={2}>
      <Stack direction="row">
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Thông tin doanh nghiệp
        </Typography>
        {hasEditRole && <EditLink onClick={onEdit}>Duyệt lại</EditLink>}
      </Stack>

      <Stack direction="row" spacing={2}>
        <Chip label={org.org_type_display} color="primary" size="small" />
        <Chip
          label={org.is_from_list ? 'Chọn từ danh sách' : 'Tạo mới'}
          color="primary"
          size="small"
        />
      </Stack>

      <Stack direction="row" spacing={2} alignItems="center">
        <Avatar alt="logo" src={org.logo || resources.icon.defaultOrg} />
        <Stack spacing={0.5}>
          <Typography sx={{ fontWeight: 700, fontSize: '18px' }}>
            {org.name}
          </Typography>
          <Typography>{org.address}</Typography>
        </Stack>
      </Stack>

      <Divider orientation="horizontal" />

      <Stack direction="row">
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Giới thiệu về công ty:
        </Typography>
        {hasEditRole && <EditLink onClick={onEdit}>Chỉnh sửa</EditLink>}
      </Stack>

      <Stack direction="row" flexWrap="wrap" columnGap={5} rowGap={2}>
        <Description label="Mã số thuế:" value={org.tax_code} />
        <Description label="Website:" value={org.site_url} />
        <Description label="Quy mô:" value={orgSize} />
        <Description
          label="Lĩnh vực kinh doanh:"
          value={orgIndustriesDisplay}
        />
      </Stack>

      <Description label="Mô tả:" value={org.about} />
    </Stack>
  );
};

export default ViewOrgInfo;
