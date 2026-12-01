export default function LoginPage() {
  return (
    <main>
      <h1>Login</h1>
      <form onSubmit={(event) => event.preventDefault()}>
        <label>
          E-mail
          <input name="email" type="email" />
        </label>
        <label>
          Senha
          <input name="password" type="password" />
        </label>
        <button type="submit">Entrar</button>
      </form>
    </main>
  )
}
