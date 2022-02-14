import { Button, ImageList, ImageListItem, Modal, Paper } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';

import styled from 'styled-components';
import { userAction } from 'redux/actions';

const ImageModal = () => {
  const dispatch = useDispatch();
  const { verificationDetail } = useSelector(state => state.user);

  const { detail, toggleImages } = verificationDetail;

  const { images } = detail;

  const toggleImage = () => dispatch(userAction.toggleImage());

  return (
    <Modal open={toggleImages} onClose={() => toggleImage()}>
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
        {images && images.length > 0 && (
          <Wrapper>
            <ImageList cols={3}>
              {images.map(item => (
                <ImageListItem key={item}>
                  <img src={item} />
                </ImageListItem>
              ))}
            </ImageList>
          </Wrapper>
        )}

        <Button
          sx={{ width: 200, alignSelf: 'flex-end' }}
          variant="outlined"
          onClick={() => toggleImage()}
        >
          Đóng
        </Button>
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
