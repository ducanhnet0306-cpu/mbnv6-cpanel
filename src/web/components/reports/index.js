import { yupResolver } from '@hookform/resolvers/yup';
import { DatePicker } from '@mui/lab';
import { FormControl, InputLabel, Stack, TextField } from '@mui/material';
import { CustomButton } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { reportAction } from 'redux/actions';
import { resources } from 'resources';
import { defaultDateFormat } from 'utils';
import * as yup from 'yup';

const defaultSx = { width: '100%', background: 'white' };
const defaultSize = 'small';
const defaultSpacing = 2;
const checkNumber = /^\d*$/;
const alertCheckNumber = 'Bạn cần phải nhập số';
const schema = yup
  .object({
    ymd: yup.date().typeError(resources.report.ymdIsRequired),
    visitor: yup
      .string()
      .required(resources.report.visitorIsRequired)
      .matches(checkNumber, alertCheckNumber),
    seller: yup
      .string()
      .required(resources.report.sellerIsRequired)
      .matches(checkNumber, alertCheckNumber),
    new_seller: yup
      .string()
      .required(resources.report.newSellerIsRequired)
      .matches(checkNumber, alertCheckNumber),
    product: yup
      .string()
      .required(resources.report.productIsRequired)
      .matches(checkNumber, alertCheckNumber),
    new_product: yup
      .string()
      .required(resources.report.newProductIsRequired)
      .matches(checkNumber, alertCheckNumber),
    tran_succeed: yup
      .string()
      .required(resources.report.tranSucceedIsRequired)
      .matches(checkNumber, alertCheckNumber),
    tran_failed: yup
      .string()
      .required(resources.report.tranFailedIsRequired)
      .matches(checkNumber, alertCheckNumber),
    quantity: yup
      .string()
      .required(resources.report.quantity)
      .matches(checkNumber, alertCheckNumber),
    amount: yup
      .string()
      .required(resources.report.amountIsRequired)
      .matches(checkNumber, alertCheckNumber)
  })
  .required();

const defaultValue = {
  ymd: new Date(),
  visitor: '',
  seller: '',
  new_seller: '',
  product: '',
  new_product: '',
  tran_succeed: '',
  tran_failed: '',
  quantity: '',
  amount: ''
};

const Report = ({ isAdd }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [pageTitle, setPageTitle] = useState(
    isAdd ? resources.report.addPageTitle : resources.report.updatePageTitle
  );

  const { result, message } = useSelector(x => x.report);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: defaultValue,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  //------------Effect------------
  useEffect(() => {
    if (!isAdd) {
      const { id } = parse(location.hash, { parseNumbers: true });
      result.id !== id ? getReport({ id }) : reset({ ...result });
    }
  }, [result]);

  // Get message
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  //------------Function------------
  const onSubmit = data => {
    if (isAdd) {
      dispatch(reportAction.createReport.request(data));
      reset({ ...defaultValue });
    } else {
      dispatch(reportAction.updateReport.request(data));
    }
  };

  const handleClean = () => {
    dispatch(reportAction.clearAllGetReport());
  };

  const getReport = ({ id }) => {
    dispatch(reportAction.getReport.request({ id }));
  };

  return (
    <>
      <Head>{pageTitle}</Head>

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
                  renderInput={params => (
                    <TextField
                      {...params}
                      size={defaultSize}
                      sx={defaultSx}
                      error={!!errors.ymd}
                      helperText={errors.ymd?.message}
                      disabled={!isAdd}
                    />
                  )}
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

export default Report;
