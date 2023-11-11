import {
  Divider,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
  css
} from '@mui/material';
import { CustomButton } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { items } from './data';
import { useIsMobile } from 'hooks';

const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 100;
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };
const defaultSpacing = { xs: 1, sm: 2 };

const RadioSelectedName = [
  { value: 'is_approved', label: 'Duyệt' },
  { value: 'approved', label: 'Không Duyệt' }
];

const RadioSelectedImage = [
  { value: 'is_approved', label: 'Duyệt' },
  { value: 'approved', label: 'Không Duyệt' }
];

const ImageWrapper = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  > a {
    max-width: 100%;
    height: 100%;
  }
  max-width: 150px;
  height: 150px;
`;

const ImageContent = styled.img`
  width: 150px;
  height: 150px;
  object-fit: cover;
`;

const Update = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const { id } = parse(location.hash, {
    parseNumbers: true
  });
  const [radioSelectedImage, setRadioSelectedImage] = useState(
    RadioSelectedImage[1].value
  );
  const [radioSelectedName, setRadioSelectedName] = useState(
    RadioSelectedName[1].value
  );
  const [valueInvalidMessage, setInvalidMessage] = useState('');

  const refInput = useRef(null);

  const handleSelectedRadioImage = (e, value) => {
    setRadioSelectedImage(value);
  };
  const handleSelectedRadioName = (e, value) => {
    setRadioSelectedName(value);
  };
  const onBackToList = () => {
    router.back();
  };

  const handleChangeInvalidMessage = e => {
    setInvalidMessage(e.target.value);
  };

  const RenderImage = ({ image, name, isNew }) => {
    return (
      <Stack
        direction={'column'}
        alignItems={'center'}
        spacing={{ xs: 1, sm: 2, md: 2 }}
      >
        <Typography variant="subtitle1">
          {isNew ? 'Thông tin mới' : 'Thông tin cũ'}
        </Typography>

        <ImageWrapper>
          <Link href={`${image}`}>
            <a target="_blank">
              <ImageContent src={image} />
            </a>
          </Link>
        </ImageWrapper>
        <Typography variant="subtitle1" fontWeight="bold">
          {name ? name : ''}
        </Typography>
      </Stack>
    );
  };

  const renderActionApproved = useMemo(() => {
    return (
      <>
        <Stack
          spacing={defaultSpacing}
          direction="column"
          justifyContent="space-between"
          alignItems="flex-start"
          height={'100%'}
          padding={2}
        >
          <Typography variant="subtitle1">Duyệt thông tin mới</Typography>

          <Stack
            direction={!isMobile ? 'row' : 'column'}
            justifyContent="flex-start"
            alignItems="center"
            spacing={1}
          >
            <Stack
              direction="column"
              justifyContent="center"
              alignItems="flex-start"
              spacing={1}
            >
              <Typography variant="subtitle1">Ảnh:</Typography>
              <RadioGroup
                name="image_approved"
                row
                value={radioSelectedImage}
                onChange={handleSelectedRadioImage}
              >
                {RadioSelectedImage.map(i => {
                  return (
                    <FormControlLabel
                      key={i.value}
                      value={i.value}
                      control={<Radio />}
                      label={i.label}
                    />
                  );
                })}
              </RadioGroup>
              <Typography variant="subtitle1">Tên ảnh:</Typography>
              <RadioGroup
                name="name_approved"
                row
                value={radioSelectedName}
                onChange={handleSelectedRadioName}
              >
                {RadioSelectedName.map(i => {
                  return (
                    <FormControlLabel
                      key={i.value}
                      value={i.value}
                      control={<Radio />}
                      label={i.label}
                    />
                  );
                })}
              </RadioGroup>
            </Stack>
            <Stack>
              {radioSelectedImage === RadioSelectedImage[1].value ||
              radioSelectedName === RadioSelectedName[1].value ? (
                <FormControl
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
                >
                  <TextField
                    variant="outlined"
                    id="invalid_message_image"
                    label="Lỗi"
                    type="text"
                    autoFocus
                    inputRef={refInput}
                    value={valueInvalidMessage}
                    onChange={event => handleChangeInvalidMessage(event)}
                    sx={!isMobile ? defaultSx : defaultMaxSx}
                    size={defaultSize}
                  />
                </FormControl>
              ) : (
                <div></div>
              )}
            </Stack>
          </Stack>
        </Stack>
      </>
    );
  }, [isMobile, radioSelectedImage, radioSelectedName]);

  const renderContentInfo = useMemo(() => {
    return (
      <Stack
        spacing={defaultSpacing}
        direction={!isMobile ? 'row' : 'column'}
        alignItems={!isMobile ? 'start' : 'center'}
        justifyItems={!isMobile ? 'start' : 'center'}
        padding={2}
        divider={<Divider orientation="vertical" flexItem />}
      >
        <RenderImage image={items?.old_image} name={items.old_name} />
        <RenderImage image={items?.image} name={items?.name} isNew={true} />
      </Stack>
    );
  }, [items, isMobile]);

  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb
          options={[
            { label: 'Doanh nghiệp chờ duyệt' },
            { label: 'Cập nhật thông tin' }
          ]}
        />
      }
    >
      <Stack spacing={defaultSpacing} direction={!isMobile ? 'row' : 'column'}>
        <Stack
          direction={'column'}
          justifyContent={'flex-start'}
          alignItems={!isMobile ? 'flex-start' : 'center'}
        >
          {renderContentInfo}
          {!isMobile && (
            <CustomButton
              content="Quay lại"
              theme="buttonBackSm"
              onClick={onBackToList}
            />
          )}
        </Stack>
        <Stack
          direction={'column'}
          justifyContent={'flex-start'}
          alignItems={!isMobile ? 'flex-start' : 'center'}
        >
          {renderActionApproved}
          <Stack justifyContent="center" alignItems="stretch">
            <CustomButton
              content="Xác nhận và tiếp tục"
              onClick={onBackToList}
            />
          </Stack>
        </Stack>
      </Stack>
      {isMobile && (
        <Stack paddingTop={3}>
          <CustomButton
            content="Quay lại"
            theme="buttonBackSm"
            onClick={onBackToList}
            showOnlyStartIcon={isMobile}
          />
        </Stack>
      )}
    </Page>
  );
};

export default Update;
