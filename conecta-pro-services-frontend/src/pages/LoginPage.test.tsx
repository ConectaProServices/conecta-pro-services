import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import LoginPage from './LoginPage.tsx'

describe('F02 login form', () => {
  it('should show email and password fields and submit button (CA02)', () => {
    render(<LoginPage />)

    expect(screen.getByRole('heading', { name: 'Login' })).toBeTruthy()
    expect(screen.getByLabelText('E-mail').getAttribute('type')).toBe('email')
    expect(screen.getByLabelText('Senha').getAttribute('type')).toBe('password')
    expect(screen.getByRole('button', { name: 'Entrar' }).getAttribute('type')).toBe(
      'submit',
    )
  })
})
