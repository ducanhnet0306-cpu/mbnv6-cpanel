import styled, { css } from 'styled-components';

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
