import { FormControlLabel, Radio, RadioGroup, Stack } from '@mui/material';
import { V2Input, V2Textarea, V2TitlePage } from 'components/v2/common';
import { V2Box, V2Page, V2TopPage } from 'components/v2/layout';
import React, { useMemo } from 'react';
import {
  CssSubTitle,
  CssTitle,
  ImageListing,
  ImageWrapperListing
} from '../style';
import { useIsMobile } from 'hooks';
import { Controller, useForm } from 'react-hook-form';
import V2CustomButton from 'components/v2/common/custom-button';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultSxMax = { width: 550, background: 'white' };
const defaultInput = { width: 326, background: 'white', height: 40 };
const defaultSxLeft = { width: 443, background: 'white' };

const RadioSelected = [
  { value: 'is_approved', label: 'Duyệt hồ sơ' },
  { value: 'approved', label: 'Không duyệt hồ sơ' }
];

const defaultValues = {
  full_name: ''
};

const ReviewJobSeekerDetail = () => {
  const isMobile = useIsMobile();
  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  const nameContent = useMemo(() => {
    return (
      <Controller
        name="full_name"
        control={control}
        render={({ field }) => (
          <V2Input
            {...field}
            label=""
            ref={field.ref}
            sx={!isMobile ? defaultInput : defaultSx}
            size={defaultSize}
          />
        )}
      />
    );
  }, []);

  const avatarContent = useMemo(() => {
    const avatar = 'https://i.postimg.cc/NLnvH4hx/SonTung.png';
    return (
      <ImageWrapperListing isMobile={isMobile}>
        {avatar === '' ? (
          <ImageListing src="/images/default_image.png" />
        ) : (
          <ImageListing src={avatar} />
        )}
      </ImageWrapperListing>
    );
  }, []);

  const renderDescription = useMemo(() => {
    return (
      <Controller
        name="content"
        control={control}
        render={({ field }) => (
          <V2Textarea
            {...field}
            minRows={5}
            variant="outlined"
            width={defaultSxMax.width}
            sx={defaultSxMax}
          />
        )}
      />
    );
  });

  const renderDescriptionInfo = useMemo(() => {
    return (
      <Controller
        name="content"
        control={control}
        render={({ field }) => (
          <V2Textarea
            {...field}
            minRows={5}
            variant="outlined"
            width={defaultSxMax.width}
            sx={defaultSxMax}
          />
        )}
      />
    );
  });

  const formList = [
    {
      name: 'Tên ứng viên',
      content: <>{nameContent}</>
    },
    {
      name: 'Ảnh đại diện',
      content: <>{avatarContent}</>
    },
    {
      name: 'Mô tả năng lực bản thân',
      content: <>{renderDescription}</>
    },
    {
      name: 'Tên nơi làm việc cũ',
      content: <>{nameContent}</>
    },
    {
      name: 'Mô tả  bản thân',
      content: <>{renderDescriptionInfo}</>
    }
  ];

  return (
    <>
      <V2Page title="Duyệt hồ sơ ứng viên ">
        {/* <BackdropLoading loading={loading} /> */}
        <V2TopPage>
          <V2TitlePage description="Duyệt hồ sơ ứng viên" backPage={true} />
        </V2TopPage>
        <Stack direction={'row'} spacing={1}>
          <V2Box align="left">
            <CssTitle>Chi tiết ứng viên</CssTitle>
            <Stack direction="column" sx={{ marginTop: '10px' }}>
              {formList.map((item, index) => {
                return (
                  <Stack
                    key={index}
                    spacing={0.5}
                    sx={{ paddingBottom: '16px' }}
                  >
                    <CssSubTitle>{`${index + 1}. ${item.name}`}</CssSubTitle>
                    <Stack
                      direction="column"
                      alignItems={'flex-start'}
                      justifyContent={'flex-start'}
                    >
                      {item.content}
                    </Stack>
                  </Stack>
                );
              })}
            </Stack>
          </V2Box>

          <Stack direction={'column'}>
            <V2Box align="left">
              <CssTitle>Duyệt hồ sơ ứng viên</CssTitle>
              <Stack direction="column" sx={{ marginTop: '10px' }}>
                <Controller
                  name="full_name"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field}>
                      {RadioSelected.map(i => {
                        return (
                          <FormControlLabel
                            key={i.value}
                            value={i.value}
                            control={
                              <Radio
                                sx={{
                                  '&.Mui-checked': {
                                    color: '#D14200'
                                  }
                                }}
                              />
                            }
                            label={i.label}
                            sx={defaultSxLeft}
                          />
                        );
                      })}
                    </RadioGroup>
                  )}
                />
              </Stack>
            </V2Box>
            <V2Box>
              <Stack sx={{ width: defaultSxLeft.width }}>
                <V2CustomButton
                  content="Áp dụng"
                  size={defaultSize}
                  sx={{ width: '100%' }}
                />
              </Stack>
            </V2Box>
          </Stack>
        </Stack>
      </V2Page>
    </>
  );
};

export default ReviewJobSeekerDetail;
