# AI Email Writer Rules

## Stack
- Next.js 14 App Router TypeScript
- Tailwind CSS + inline styles
- Avoid typos in tailwind and inline css
- @supabase/auth-helpers-nextjs (NOT @supabase/ssr)
- Google Gemini Flash (model: gemini-2.0-flash, apiVersion: v1)
- Resend for email sending
- Sonner for toasts
- Lucide React for icons
- date-fns for dates
- papaparse for CSV parsing

## Critical Rules
- createClientComponentClient → client components
- createServerComponentClient → server components
- createRouteHandlerClient → API routes
- Always try/catch with descriptive errors
- Always add loading and error states
- Mobile responsive always
- Use inline styles when Tailwind conflicts
- Never use @supabase/ssr
- Always use await for supabase functions
- Use require() for CommonJS packages