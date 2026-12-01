import { render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

function CurrentPath() {
  const { pathname } = useLocation()
  return <output aria-label="Current path">{pathname}</output>
}

describe('F01 login entry route', () => {
  it('should render the login screen at /login (CA01)', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Login' })).toBeTruthy()
  })

  it('should redirect / to /login (RF03)', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
        <CurrentPath />
      </MemoryRouter>,
    )

    expect(screen.getByLabelText('Current path').textContent).toBe('/login')
  })
})
