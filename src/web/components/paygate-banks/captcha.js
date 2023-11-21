import {
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { ComboBox, CustomButton, SelectFilter } from 'components/common';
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
import { bankAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

const BC_data = [{ label: 'Danh mục' }, { label: 'Yêu cầu ngân hàng' }];

const ImageWrapper = styled.div`
  display: flex;
  justify-content: center;
  height: 100px;
  width: ${props => (props.$width ? '300px' : '350px')};
`;

const ImageContent = styled.img`
  width: ${props => (props.$width ? '300px' : '350px')};
  object-fit: cover;
`;

const defaultLimit = 100;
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
  captcha: yup.string().required('Nhập mã capcha!')
});

const RequestCaptcha = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const {
    authCaptcha: { loading, message }
  } = useSelector(state => state.bank);
  const [codeBank, setCodeBank] = useState('');
  const [imageCaptcha, setImageCaptcha] = useState('');
  const [key, setKey] = useState('');
  const [isTime, setIsTime] = useState(false);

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

  useEffect(() => {
    if (isTime) {
      const interval = setInterval(() => {
        getCaptchaByKey(codeBank, key);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isTime, codeBank, key]);

  useEffect(() => {
    if (message?.content) {
      const { type, content } = message;
      const onClose = () => dispatch(bankAction.cleanMessageAuthCaptcha());
      toast(content, { type, onClose });
      resetValue();
    }
  }, [message]);

  const handleChangeCodeBank = (e, value) => {
    setCodeBank(e.target.value);
    getKeyByCodeBank(e.target.value);
  };

  const getKeyByCodeBank = async code => {
    const param = {
      bank: code
    };
    const { response } = await bankServices.getKeyCaptcha(param);
    if (response?.key) {
      getCaptchaByKey(code, response?.key);
      setKey(response?.key);
    }
  };

  const getCaptchaByKey = async (bank, key) => {
    const params = {
      bank: bank,
      key
    };
    const { response } = await bankServices.getKeyCaptcha(params);
    if (response?.image) {
      setImageCaptcha(response?.image);
      setIsTime(false);
    } else {
      setIsTime(true);
    }
  };

  const onSubmit = data => {
    const params = {
      bank: codeBank,
      key,
      captcha: data.captcha
    };
    reset({ ...defaultValue });
    dispatch(bankAction.authCaptcha.request(params));
  };

  const resetValue = () => {
    setCodeBank('');
    setImageCaptcha('');
    setKey('');
    setIsTime(false);
  };

  // get captcha button loading
  const onGetCaptcha = () => {
    getKeyByCodeBank(codeBank);
  };

  const infoAuthCaptcha = useMemo(() => {
    return (
      <>
        <Stack spacing={defaultSpacing}>
          <ImageWrapper $width={isMobile}>
            <ImageContent $width={isMobile} src={imageCaptcha} />
          </ImageWrapper>

          <Stack direction={'row'} spacing={1}>
            <Controller
              name="captcha"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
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
              content="Xác nhân"
              loading={loading}
            />
          </Stack>
        </Stack>
      </>
    );
  }, [watch('captcha'), imageCaptcha, codeBank, defaultValue, loading]);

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
              color="primary"
              disabled={codeBank === ''}
              onClick={onGetCaptcha}
            >
              <AutorenewIcon color="primary" />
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
