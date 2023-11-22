import {
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { CustomButton } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import React, { useEffect, useMemo, useState } from 'react';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import styled from 'styled-components';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Controller, useForm } from 'react-hook-form';
import { bankServices } from 'services';
import { toast } from 'react-toastify';

const BC_data = [{ label: 'Danh mục' }, { label: 'Yêu cầu ngân hàng' }];

const ImageWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  max-width: ${props => (props.$width ? '250px' : '350px')};
  height: 220px;
`;

const ImageContent = styled.img`
  width: ${props => (props.$width ? '250px' : '350px')};
  height: 220px;
  object-fit: contain;
`;

const defaultSx = { width: 300, background: 'white' };
const defaultSize = 'small';
const defaultSxFilter = { width: 250, background: 'white' };
const defaultSpacing = 2;

const codeBanks = [
  { value: 'VCB', label: 'VCB' },
  { value: 'ACB', label: 'ACB' }
];

const defaultValue = {
  captcha: ''
};

const schema = yup.object({
  captcha: yup.string().required('Nhập mã captcha!')
});

const RequestCaptcha = () => {
  const isMobile = useIsMobile();

  const [codeBank, setCodeBank] = useState('');
  const [imageCaptcha, setImageCaptcha] = useState();
  const [key, setKey] = useState('');
  const [isTime, setIsTime] = useState(false);
  const [isCheck, setIsCheck] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: defaultValue,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // get key  by code bank
  useEffect(() => {
    if (isCheck) {
      const interval = setInterval(() => {
        getKeyByCodeBank(codeBank);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isCheck, codeBank]);

  // get image captcha by time
  useEffect(() => {
    if (isTime) {
      const interval = setInterval(() => {
        getCaptchaByKey(codeBank, key);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isTime, codeBank, key]);

  const handleChangeCodeBank = (e, value) => {
    setCodeBank(e.target.value);
    getKeyByCodeBank(e.target.value);
  };

  const getKeyByCodeBank = async code => {
    setIsTime(false);
    setIsCheck(false);

    const param = {
      bank: code
    };
    const { response } = await bankServices.getKeyCaptcha(param);

    if (response?.key) {
      getCaptchaByKey(code, response?.key);
      setKey(response?.key);
    }
    if (response?.code === 'invalid') {
      setIsCheck(true);
      toast.error(response?.message);
    }
  };

  const getCaptchaByKey = async (bank, key) => {
    const params = {
      bank: bank,
      key
    };
    const { response } = await bankServices.getImageCaptcha(params);
    if (response?.image) {
      setImageCaptcha(response?.image);
      setIsTime(false);
    } else {
      setIsTime(true);
    }
  };

  // handel captcha
  const onSubmit = async data => {
    const params = {
      bank: codeBank,
      key,
      captcha: data.captcha
    };
    const { response } = await bankServices.authCaptcha(params);
    {
      response?.key === key && response?.captcha === data.captcha
        ? resetValue()
        : reset();
    }
  };

  const resetValue = () => {
    setCodeBank('');
    setImageCaptcha();
    setKey('');
    setIsTime(false);
    setIsCheck(false);
    reset();
  };

  // get captcha button loading
  const onGetCaptcha = () => {
    getKeyByCodeBank(codeBank);
  };

  const infoAuthCaptcha = useMemo(() => {
    return (
      <>
        <Stack
          spacing={defaultSpacing}
          alignItems={'flex-start'}
          justifyItems={'flex-start'}
        >
          <ImageWrapper $width={isMobile}>
            {imageCaptcha && (
              <ImageContent $width={isMobile} src={imageCaptcha} />
            )}
          </ImageWrapper>

          <Stack
            direction={!isMobile ? 'row' : 'column'}
            spacing={1}
            alignItems={!isMobile ? 'flex-start' : 'center'}
          >
            <Controller
              name="captcha"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  disabled={imageCaptcha ? false : true}
                  label="Mã captcha"
                  size={defaultSize}
                  sx={!isMobile ? defaultSxFilter : defaultSx}
                  error={!!errors.captcha}
                  helperText={errors?.captcha && errors?.captcha?.message}
                />
              )}
            />

            <CustomButton
              type="submit"
              onClick={handleSubmit(onSubmit)}
              content="Xác nhận"
              disabled={imageCaptcha ? false : true}
            />
          </Stack>
        </Stack>
      </>
    );
  }, [watch('captcha'), imageCaptcha, codeBank, defaultValue, isMobile]);

  const renderInfoCaptcha = useMemo(() => {
    return (
      <Box align="left" fullWidth>
        <Stack direction="column" spacing={defaultSpacing}>
          <Stack direction={'row'} spacing={1} alignItems={'center'}>
            <FormControl
              size={defaultSize}
              sx={!isMobile ? defaultSxFilter : defaultSx}
            >
              <InputLabel id="bank">Mã Ngân hàng</InputLabel>
              <Select
                displayEmpty
                value={codeBank}
                labelId="bank"
                label="Mã Ngân hàng"
                onChange={handleChangeCodeBank}
                size={defaultSize}
              >
                {codeBanks.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <IconButton
              color={codeBank === '' ? 'default' : 'primary'}
              disabled={codeBank === ''}
              onClick={onGetCaptcha}
            >
              <AutorenewIcon />
            </IconButton>
          </Stack>
          {infoAuthCaptcha}
        </Stack>
      </Box>
    );
  }, [isMobile, codeBank, defaultValue]);

  return (
    <>
      <Head>
        <title>Yêu cầu ngân hàng</title>
      </Head>

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        {renderInfoCaptcha}
      </Page>
    </>
  );
};

export default RequestCaptcha;
