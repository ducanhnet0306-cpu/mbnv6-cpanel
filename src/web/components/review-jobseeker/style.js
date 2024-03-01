import styled, { css } from 'styled-components';

const $colorText = '#000000';

export const ImageWrapperListing = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  > a {
    max-width: 100%;
    height: 100%;
  }
  height: 100px;
  width: 100px;
`;

export const ImageListing = styled.img`
  max-width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
`;

export const CssText = styled.div`
  color: #6cabff;
`;

export const CssTitle = styled.h2`
  font-size: 16px;
  color: $colorText;
  font-weight: bold;
`;
export const CssSubTitle = styled.h2`
  font-size: 14px;
  color: $colorText;
  font-weight: bold;
`;
