import { useRouter } from '@tanstack/solid-router'
import { useServerFn } from '@tanstack/solid-start'
import { useMutation } from '../hooks/useMutation'
import { signupFn } from '../routes/signup'
import { Auth } from './Auth'
import { Show } from 'solid-js'

export function Login() {
  const router = useRouter()

  const loginMutation = useMutation({
    fn: async (data: { email: string; password: string }) => {
      // Implement login directly here since loginFn is not exported
      const { auth } = await import('../library/adapters')
      try {
        await auth.signIn(data.email, data.password)
        return { error: false, message: '' }
      } catch (error: any) {
        return { error: true, message: error.message || 'Login failed' }
      }
    },
    onSuccess: async (ctx) => {
      if (!ctx.data?.error) {
        await router.invalidate()
        // @ts-ignore - Solid Router navigate signature
        router.navigate({ to: '/' })
        return
      }
    },
  })

  const signupMutation = useMutation({
    fn: useServerFn(signupFn),
  })

  return (
    <Auth
      actionText="Login"
      status={loginMutation.status}
      onSubmit={(e) => {
        const formData = new FormData(e.target as HTMLFormElement)

        loginMutation.mutate({
          email: formData.get('email') as string,
          password: formData.get('password') as string,
        })
      }}
      afterSubmit={
        <Show when={loginMutation.data}>
          <>
            <div class="text-red-400">{loginMutation.data?.message}</div>
            <Show
              when={
                loginMutation.data?.error &&
                loginMutation.data?.message === 'Invalid login credentials'
              }
            >
              <div>
                <button
                  class="text-blue-500"
                  onClick={(e) => {
                    const formData = new FormData(
                      (e.target as HTMLButtonElement).form!,
                    )

                    signupMutation.mutate({
                      email: formData.get('email') as string,
                      password: formData.get('password') as string,
                    })
                  }}
                  type="button"
                >
                  Sign up instead?
                </button>
              </div>
            </Show>
          </>
        </Show>
      }
    />
  )
}
