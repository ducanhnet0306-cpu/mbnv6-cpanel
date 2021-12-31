import { useDispatch, useSelector } from 'react-redux';

import { MainContent } from 'components/layout/common';
import React from 'react';
import styled from 'styled-components';
import { userAction } from 'redux/actions';

const {
  Modal,
  Paper,
  Button,
  ImageList,
  ImageListItem
} = require('@mui/material');

const ImageModal = () => {
  const dispatch = useDispatch();
  const { verificationDetail } = useSelector(state => state.user);

  const { images } = verificationDetail.detail;

  const toggleImage = () => dispatch(userAction.toggleImage());
  return (
    <Modal
      hideBackdrop
      open={verificationDetail.toggleImages || false}
      onClose={() => toggleImage()}
      keepMounted
    >
      <Paper
        style={{
          position: 'absolute',
          top: '50%',
          left: '60%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'whiteSmoke',
          width: '45%',
          height: '80%',
          borderRadius: 5,
          boxShadow: 24,
          padding: '3%'
        }}
      >
        <Wrapper>
          <ImageList cols={3}>
            {images.map(item => (
              <ImageListItem key={item}>
                <img src={item} />
              </ImageListItem>
            ))}
          </ImageList>

          <Button
            sx={{ width: 200, alignSelf: 'flex-end' }}
            variant="outlined"
            onClick={() => toggleImage()}
          >
            Đóng
          </Button>
        </Wrapper>
      </Paper>
    </Modal>
  );
};

export default ImageModal;

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
  width: 100%;
`;
