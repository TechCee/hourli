import { CreateCompanyForm } from "@/components/control/create-company-form"

export default function NewCompanyPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Create company</h1>
        <p className="mt-1 text-sm text-slate-400">
          Set up a new company workspace and create its admin account. The admin will receive login credentials.
        </p>
      </div>
      <CreateCompanyForm />
    </div>
  )
}
