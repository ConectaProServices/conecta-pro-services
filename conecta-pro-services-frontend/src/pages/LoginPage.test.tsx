import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LoginPage from './LoginPage.tsx'

function snapshotStorage(storage: Storage) {
  const entries: Array<[string, string]> = []

  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index)

    if (key === null) {
      continue
    }

    const value = storage.getItem(key)

    if (value !== null) {
      entries.push([key, value])
    }
  }

  return entries.sort(([left], [right]) => left.localeCompare(right))
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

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

  it('does not send an authentication request on submit (CA03)', () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const xhrSendSpy = vi
      .spyOn(XMLHttpRequest.prototype, 'send')
      .mockImplementation(() => undefined)

    render(<LoginPage />)

    const email = screen.getByLabelText('E-mail')
    const password = screen.getByLabelText('Senha')
    const submitButton = screen.getByRole('button', { name: 'Entrar' })
    const form = submitButton.closest('form')

    if (!form) {
      throw new Error('Expected the submit button to belong to a form')
    }

    fireEvent.change(email, { target: { value: 'ana@example.test' } })
    fireEvent.change(password, { target: { value: 'example-password' } })
    fireEvent.click(submitButton)

    expect(fetchSpy).not.toHaveBeenCalled()
    expect(xhrSendSpy).not.toHaveBeenCalled()
    expect(form.hasAttribute('action')).toBe(false)
    expect(submitButton.hasAttribute('formaction')).toBe(false)
  })

  it('does not persist credentials or create a session/token on submit (CA04)', () => {
    const localStorageBefore = snapshotStorage(localStorage)
    const sessionStorageBefore = snapshotStorage(sessionStorage)
    const cookieBefore = document.cookie
    const storageSetItemSpy = vi.spyOn(Storage.prototype, 'setItem')

    render(<LoginPage />)

    const email = screen.getByLabelText('E-mail')
    const password = screen.getByLabelText('Senha')
    const submitButton = screen.getByRole('button', { name: 'Entrar' })

    fireEvent.change(email, { target: { value: 'ana@example.test' } })
    fireEvent.change(password, { target: { value: 'example-password' } })
    fireEvent.click(submitButton)

    expect(storageSetItemSpy).not.toHaveBeenCalled()
    expect(snapshotStorage(localStorage)).toEqual(localStorageBefore)
    expect(snapshotStorage(sessionStorage)).toEqual(sessionStorageBefore)
    expect(document.cookie).toBe(cookieBefore)
  })
})
