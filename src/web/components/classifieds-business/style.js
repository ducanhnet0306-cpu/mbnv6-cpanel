import { LoadingButton } from '@mui/lab';
import styled, { css } from 'styled-components';

export const ButtonWrapper = styled(LoadingButton)`
  font-size: 14px;
  color: white;
  padding: 5px 7px;
  border-radius: 8px;
  cursor: pointer;
  text-transform: capitalize;
  box-shadow: 5px 5px 20px rgb(0 0 0 / 10%);
  ${props => {
    switch (props.$background) {
      case 'blue':
        return css`
          background-color: #1976d2;
          &:hover {
            background-color: #0a5999;
          }
        `;
      default:
        return css`
          background-color: #d71c1c;
          &:hover {
            background-color: #a52b2b;
          }
        `;
    }
  }}
`;

export const ImageWrapperUpdate = styled.div`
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

export const ImageContentUpdate = styled.img`
  width: 150px;
  height: 150px;
  object-fit: cover;
`;

export const ImageWrapperListing = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  > a {
    max-width: 100%;
    height: 100%;
  }
  ${props => {
    switch (props.$imgSmall) {
      case 'link':
        return css`
          height: 200px;
          width: 200px;
        `;
      default:
        return css`
          height: 100px;
          width: 100px;
        `;
    }
  }}
`;

export const ImageListing = styled.img`
  max-width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const ImageWrapperSmall = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  > a {
    max-width: 100%;
    height: 100%;
  }
  max-width: 50px;
  height: 50px;
`;

export const ImageContentSmall = styled.img`
  width: 50px;
  height: 50px;
  object-fit: cover;
`;
