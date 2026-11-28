import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"

import { getCompany, updateCompany, type CompanyPatch } from "~/services/company"
import { queryKeys } from "~/services/queryKeys"

export const COMPANY_SAVED_MESSAGE = "Company settings saved"

export function useCompanyQuery() {
  return useQuery({ queryKey: queryKeys.company.detail, queryFn: getCompany })
}

export function useUpdateCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (patch: CompanyPatch) => updateCompany(patch),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.company.detail, updated)
      toast.success(COMPANY_SAVED_MESSAGE)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
