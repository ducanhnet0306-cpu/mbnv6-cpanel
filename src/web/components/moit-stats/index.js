import { yupResolver } from '@hookform/resolvers/yup';
import { DatePicker } from '@mui/lab';
import { Stack, TextField } from '@mui/material';
import { CustomButton, SelectFilter } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { moitStatsAction } from 'redux/actions';
import { resources } from 'resources';
import { defaultDateFormat, websites } from 'utils';
import * as yup from 'yup';

const defaultSx = { width: '100%', background: 'white' };
const defaultSize = 'small';
const defaultSpacing = 2;
const updatedWebsites = [...websites, { label: 'Vieclam.net', value: 3 }];

const schema = yup
  .object({
    ymd: yup.date().typeError(resources.report.ymdIsRequired),
    site_id: yup.number().typeError(resources.report.siteIdIsRequired),
    visitor: yup.number().typeError(resources.report.visitorIsRequired),
    seller: yup.number().typeError(resources.report.sellerIsRequired),
    new_seller: yup.number().typeError(resources.report.newSellerIsRequired),
    product: yup.number().typeError(resources.report.productIsRequired),
    new_product: yup.number().typeError(resources.report.newProductIsRequired),
    tran_succeed: yup
      .number()
      .typeError(resources.report.tranSucceedIsRequired),
    tran_failed: yup.number().typeError(resources.report.tranFailedIsRequired),
    quantity: yup.number().typeError(resources.report.quantityIsRequired),
    amount: yup.number().typeError(resources.report.amountIsRequired)
  })
  .required();

const defaultValue = {
  ymd: new Date(),
  site_id: '',
  visitor: 0,
  seller: 0,
  new_seller: 0,
  product: 0,
  new_product: 0,
  tran_succeed: 0,
  tran_failed: 0,
  quantity: 0,
  amount: 0
};

const MoitStat = ({ isAdd }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [pageTitle, setPageTitle] = useState(
    isAdd ? resources.report.addPageTitle : resources.report.updatePageTitle
  );

  const { result, message } = useSelector(x => x.moitStats);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: defaultValue,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  //------------Effect------------
  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        dispatch(moitStatsAction.getMoitStatsDetail.request({ id }));
      }
    }
  }, []);

  // Get message
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Reset form nếu lấy được data
  useEffect(() => {
    if (result) {
      if (!isAdd) {
        reset({ ...result });
      }
    }
  }, [result]);

  //------------Function------------
  const onSubmit = data => {
    // const formatDate = format(data.ymd, 'yyyy/MM/dd');
    if (isAdd) {
      dispatch(moitStatsAction.createMoitStats.request(data));
      reset({ ...defaultValue });
    } else {
      dispatch(moitStatsAction.updateMoitStats.request(data));
    }
  };

  const handleClean = () => {
    dispatch(moitStatsAction.clearAllGetMoitStats());
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: pageTitle }]} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} mt={1} sx={{ maxWidth: 500 }}>
            <Controller
              name="ymd"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày báo cáo"
                  inputFormat={defaultDateFormat}
                  disabled={!isAdd}
                  renderInput={params => (
                    <TextField
                      {...params}
                      size={defaultSize}
                      sx={defaultSx}
                      error={!!errors.ymd}
                      helperText={errors.ymd?.message}
                    />
                  )}
                />
              )}
            />

            <Controller
              name="site_id"
              control={control}
              render={({ field }) => (
                <SelectFilter
                  {...field}
                  label="Website"
                  value={watch('site_id')}
                  dataSource={updatedWebsites}
                  error={!!errors.site_id}
                  errorMessage={errors.site_id?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="visitor"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Số lượng truy cập"
                  error={!!errors.visitor}
                  helperText={errors.visitor?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="seller"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Số người bán"
                  error={!!errors.seller}
                  helperText={errors.seller?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="new_seller"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Số người bán mới"
                  error={!!errors.new_seller}
                  helperText={errors.new_seller?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="product"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tổng số sản phẩm"
                  error={!!errors.product}
                  helperText={errors.product?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="new_product"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Số sản phẩm mới"
                  error={!!errors.new_product}
                  helperText={errors.new_product?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="quantity"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Số lượng giao dịch"
                  error={!!errors.quantity}
                  helperText={errors.quantity?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="tran_succeed"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tổng số đơn hàng thành công"
                  error={!!errors.tran_succeed}
                  helperText={errors.tran_succeed?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="tran_failed"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tổng số đơn hàng không thành công"
                  error={!!errors.tran_failed}
                  helperText={errors.tran_failed?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="amount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tổng giá trị giao dịch"
                  error={!!errors.amount}
                  helperText={errors.amount?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={defaultSpacing}
            >
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={() => router.back()}
              />

              <CustomButton
                content={
                  isAdd
                    ? resources.report.addPageTitle
                    : resources.report.updatePageTitle
                }
                theme={isAdd ? 'buttonCreateSm' : 'buttonUpdateSm'}
                type="submit"
                disabled={!isDirty}
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default MoitStat;
