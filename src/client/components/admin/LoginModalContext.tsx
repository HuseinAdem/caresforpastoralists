import { createContext, useContext } from 'react'

export const LoginModalContext = createContext<{ openLogin: () => void }>({
  openLogin: () => {},
})

export function useLoginModal() {
  return useContext(LoginModalContext)
}
