import styled, { css } from 'styled-components';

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
