import { useSelector, useDispatch } from 'react-redux'
import { useEffect } from 'react'
import { NextPage } from 'next';
import { useRouter } from 'next/router'
import Link from 'next/link'
import { END } from 'redux-saga'
import styled from 'styled-components';
import { wrapper } from '../../../../redux/store'
import { connect } from "react-redux";
import { user } from '../../../../redux/actions'
import { PrimaryButton } from '../../../../components/common/button'
import styles from '../../../../styles/Home.module.scss'
import { device } from '../../../../styles/break-points'

const Container = styled.div`
  background: #0671CA;
  padding: 8px 24px;
  border-radius: 8px;
  border: 1px;
  margin-left: 1rem;
  margin-right: 1rem;
  box-shadow: 5px 5px 20px rgb(0 0 0 / 10%);
  padding: 1rem;
  width: 100%;
  ${device.up.md`
    background: #ccc;
  `};
`;


const Profile = (props) => {
  const dispatch = useDispatch()
  const router = useRouter()

  console.log(router.query);
  const userInfo = useSelector(state => state.user.getById)

  //const userInfo = props.state.user.getById
  const loading = !(userInfo && userInfo.id === parseInt(router.query.id))

  useEffect(() => {
    if (router.isReady) {
      dispatch(user.getById.request({ id: router.query.id }))
    }
  }, [router.isReady])


  return (
    <>
      <div className={styles.cardContainer}>
        <div className={styles.card}>
          {
            loading && <div>Loading ... </div>
          }
          {
            !loading && <div>
              <div>id: {userInfo.id}</div>
              <div>user_name: {userInfo.user_name}</div>
              <div>phone: {userInfo.phone}</div>
            </div>
          }
        </div>
      </div>

    </>
  )
}

// export const getServerSideProps = wrapper.getServerSideProps((store) => async ({ query }) => {
//   store.dispatch(user.getById.request({ id: query.id }))
//   store.dispatch(END);
//   await store.sagaTask.toPromise()
//   return { props: { state: store.getState() } }
// })

export default Profile
