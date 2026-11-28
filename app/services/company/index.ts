import { readStore, simulateRequest, writeStore } from "../mockStore/store"
import type { Company } from "../mockStore/types"

export type CompanyPatch = Partial<Omit<Company, "id">>

/**
 * Loads the company profile.
 * @return Promise of the company.
 */
export function getCompany(): Promise<Company> {
  return simulateRequest(() => ({ ...readStore().company }))
}

/**
 * Saves changes to the company profile.
 * @param patch - Fields to change.
 * @return Promise of the updated company.
 */
export function updateCompany(patch: CompanyPatch): Promise<Company> {
  return simulateRequest(() => {
    const next = writeStore((current) => ({
      ...current,
      company: { ...current.company, ...patch },
    }))
    return { ...next.company }
  })
}
