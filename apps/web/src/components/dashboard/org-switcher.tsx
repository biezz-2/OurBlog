'use client'

import { OrganizationSwitcher } from "@clerk/nextjs"

export function OrgSwitcher() {
  return (
    <OrganizationSwitcher 
        hidePersonal
        afterCreateOrganizationUrl="/dashboard/:id"
        afterLeaveOrganizationUrl="/dashboard"
        afterSelectOrganizationUrl="/dashboard/:id"
        appearance={{
            elements: {
                rootBox: "w-full",
                organizationSwitcherTrigger: "w-full border border-input px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground justify-between",
                organizationSwitcherTriggerIcon: "mr-2 h-4 w-4",
            }
        }}
    />
  )
}
