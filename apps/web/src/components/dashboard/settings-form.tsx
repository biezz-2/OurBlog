'use client'

import { useActionState } from 'react'
import { updateSiteConfig } from '@/lib/actions'
import { Loader2 } from 'lucide-react'

// Fix: updateSiteConfig signature might need adjustment or wrapper to match useActionState expected signature
// if strictly using React 19 useActionState.
// For now, assuming updateSiteConfig returns a plain object.

interface FormState {
  message: string
  error: string
}

const initialState: FormState = {
  message: '',
  error: '',
}

export function SettingsForm({ initialData }: { initialData: Record<string, any> }) {
  // Wrapper to match useActionState signature (state, payload)
  const [state, formAction, isPending] = useActionState(
     async (prevState: FormState, formData: FormData) => {
        const result = await updateSiteConfig(formData)
        if (result.error) return { error: result.error, message: '' }
        return { message: 'Saved successfully', error: '' }
     },
     initialState
  )

  return (
    <form action={formAction} className="space-y-6 max-w-xl">
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium">Site Name</label>
        <input
          name="name"
          id="name"
          defaultValue={initialData?.name || ''}
          required
          className="flex h-10 w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-950 dark:ring-offset-neutral-950 dark:placeholder:text-neutral-400 dark:focus-visible:ring-neutral-300"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">Description</label>
        <textarea
          name="description"
          id="description"
          defaultValue={initialData?.description || ''}
          className="flex min-h-[80px] w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-950 dark:ring-offset-neutral-950 dark:placeholder:text-neutral-400 dark:focus-visible:ring-neutral-300"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="subdomain" className="text-sm font-medium">Subdomain</label>
        <div className="flex items-center space-x-2">
            <input
            name="subdomain"
            id="subdomain"
            defaultValue={initialData?.subdomain || ''}
            className="flex h-10 w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-950 dark:ring-offset-neutral-950 dark:placeholder:text-neutral-400 dark:focus-visible:ring-neutral-300"
            />
            <span className="text-sm text-neutral-500">.saas.com</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-neutral-900 text-neutral-50 hover:bg-neutral-900/90 h-10 px-4 py-2 dark:bg-neutral-50 dark:text-neutral-900 dark:hover:bg-neutral-50/90"
        >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
        </button>
        {state.message && <p className="text-sm text-green-600">{state.message}</p>}
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      </div>
    </form>
  )
}
