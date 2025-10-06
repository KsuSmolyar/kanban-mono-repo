import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "../store"
import { checkAuth, loginUser, logoutUser } from "../store/auth/authSlice"

export const AuthTest = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { user, loading, error } = useSelector((state: RootState) => state.auth)

  useEffect(() => {
    dispatch(checkAuth())
  }, [dispatch])

  if (loading) return <p>Loading...</p>
  if (error) return <p>Error: {error}</p>

  return (
    <div>
      {user ? (
        <>
          <p>Logged in as {user.name}</p>
          <button onClick={() => dispatch(logoutUser())}>Logout</button>
        </>
      ) : (
        <button onClick={() => dispatch(loginUser({ email: 'test@test.com', password: '123456' }))}>
          Login
        </button>
      )}
    </div>
  )
}
