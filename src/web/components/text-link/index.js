import React, { useRef, useState } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import styled from 'styled-components';

const TextLink = ({
  children,
  length,
  isAdd,
  currentslide,
  setCurrentslide
}) => {
  const SampleNextArrow = props => {
    const { className, style, onClick } = props;
    return (
      <div
        className={className}
        style={{
          ...style,
          display: 'block',
          background: '#1F7CF7',
          borderRadius: '40px'
        }}
        onClick={onClick}
      />
    );
  };

  const SamplePrevArrow = props => {
    const { className, style, onClick } = props;
    return (
      <div
        className={className}
        style={{
          ...style,
          display: 'block',
          background: '#1F7CF7',
          borderRadius: '40px'
        }}
        onClick={onClick}
      />
    );
  };

  const settings = {
    dots: false,
    infinite: false,
    speed: 100,
    swipe: false,
    slidesToScroll: 1,
    // slidesToShow: 5,
    variableWidth: true,
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,
    afterChange: index => {
      setCurrentslide(index);
    }
    // responsive: [
    //   {
    //     breakpoint: 1685,
    //     settings: {
    //       slidesToShow: 4,
    //       slidesToScroll: 1
    //     }
    //   },
    //   {
    //     breakpoint: 1295,
    //     settings: {
    //       slidesToShow: 3,
    //       slidesToScroll: 1
    //     }
    //   },
    //   {
    //     breakpoint: 1110,
    //     settings: {
    //       slidesToShow: 2,
    //       slidesToScroll: 1
    //     }
    //   }
    // ]
  };

  return (
    <SliderContainer>
      <SliderStyle
        ref={slider => {
          isAdd ? slider?.slickGoTo(length) : slider?.slickGoTo(currentslide);
        }}
        {...settings}
      >
        {children}
      </SliderStyle>
    </SliderContainer>
  );
};

export default TextLink;

export const Container = styled.div`
  width: 100%;
  margin: 0px 0px 0px 200px;
  position: relative;
  padding: 0;
`;

const SliderContainer = styled(Container)`
  width: 100%;
`;

const SliderStyle = styled(Slider)`
  /* .slick-track{
    left: 600px !important;
  } */
`;

const NextButton = styled.div`
  background: #0854b8;
  width: 40px;
  height: 40px;
  &:hover {
    background: #0854b8;
  }
  &::before {
  }
`;
