import {
  FormControl,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { CustomButton } from 'components/common';
import { useIsMobile } from 'hooks';
import React, { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Controller, useForm } from 'react-hook-form';
import { bankServices } from 'services';
import { LoadingButton } from '@mui/lab';

const ImageWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  max-width: ${props => (props.$width ? '200px' : '320px')};
  height: ${props => (props.$width ? '70px' : '90px')};
  border: 1px solid #c4c4c4;
`;

const ImageContent = styled.img`
  padding: 4px;
  width: ${props => (props.$width ? '200px' : '320px')};
  height: ${props => (props.$width ? '70px' : '90px')};
  object-fit: cover;
`;

const defaultSx = { width: 320, background: 'white' };
const defaultSize = 'small';
const defaultSizeSx = { width: 200, background: 'white' };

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

const RequestCaptcha = ({ onClose }) => {
  const isMobile = useIsMobile();

  const [codeBank, setCodeBank] = useState('');
  const [imageCaptcha, setImageCaptcha] = useState();
  const [key, setKey] = useState('');
  const [isTime, setIsTime] = useState(false);
  const [errorCodeBank, SetErrorCodeBank] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: defaultValue,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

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
    setKey('');
    setIsTime(false);
    const param = {
      bank: code
    };
    const { response } = await bankServices.getKeyCaptcha(param);

    if (response?.key) {
      getCaptchaByKey(code, response?.key);
      setKey(response?.key);
      SetErrorCodeBank('');
    }
    if (response?.code === 'invalid') {
      SetErrorCodeBank(response?.message);
      setCodeBank('');
      setImageCaptcha();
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
        : errorCaptcha();
    }
  };

  const resetValue = () => {
    setCodeBank('');
    setImageCaptcha();
    setKey('');
    setIsTime(false);
    reset();
    onCloseModal();
  };

  // close modal
  const onCloseModal = () => {
    onClose();
  };

  const errorCaptcha = () => {
    setError('captcha', { type: 'validate', message: 'Sai mã captcha!' });
  };

  const infoAuthCaptcha = useMemo(() => {
    return (
      <>
        <Stack
          direction={'row'}
          justifyContent={'end'}
          alignItems={'flex-start'}
          paddingLeft={2}
        >
          <Typography paddingRight={1}>Mã captcha:</Typography>
          <Stack spacing={1}>
            <Stack direction={'column'} spacing={1} width={'100%'}>
              <ImageWrapper $width={isMobile}>
                {imageCaptcha ? (
                  <ImageContent
                    $width={isMobile}
                    src={`data:image/jpg;base64,${imageCaptcha}`}
                    alt="Red dot"
                  />
                ) : key !== '' ? (
                  <LoadingButton loading color="primary" />
                ) : null}
              </ImageWrapper>

              <Controller
                name="captcha"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    disabled={imageCaptcha ? false : true}
                    size={defaultSize}
                    sx={!isMobile ? defaultSx : defaultSize}
                    error={!!errors.captcha}
                    helperText={errors?.captcha && errors?.captcha?.message}
                  />
                )}
              />
              <Stack
                spacing={1}
                alignItems={'center'}
                justifyContent={'center'}
              >
                <CustomButton
                  type="submit"
                  onClick={handleSubmit(onSubmit)}
                  content="Xác nhận"
                  disabled={imageCaptcha ? false : true}
                />
              </Stack>
            </Stack>
          </Stack>
        </Stack>
      </>
    );
  }, [watch('captcha'), imageCaptcha, codeBank, defaultValue, isMobile, key]);

  const renderInfoCaptcha = useMemo(() => {
    return (
      <Stack
        direction="column"
        spacing={1}
        alignItems={!isMobile ? 'end' : 'center'}
      >
        <Stack direction="column" justifyContent="flex-start">
          <Typography color="red">
            <i>{errorCodeBank}</i>
          </Typography>
          <Stack
            direction={'row'}
            alignItems={'center'}
            justifyContent={'space-between'}
          >
            <Stack direction="row">
              <Typography paddingRight={1}>Mã ngân hàng:</Typography>
            </Stack>

            <FormControl
              size={defaultSize}
              sx={!isMobile ? defaultSx : defaultSizeSx}
            >
              <Select
                displayEmpty
                value={codeBank}
                labelId="bank"
                onChange={handleChangeCodeBank}
                size={defaultSize}
                sx={!isMobile ? defaultSx : defaultSizeSx}
              >
                {codeBanks.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {infoAuthCaptcha}
      </Stack>
    );
  }, [isMobile, codeBank, defaultValue, imageCaptcha, errorCodeBank, key]);

  return <>{renderInfoCaptcha}</>;
};

export default RequestCaptcha;
